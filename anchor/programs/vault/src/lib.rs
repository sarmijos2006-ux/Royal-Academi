use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, MintTo, Burn, Transfer, FreezeAccount, ThawAccount};

declare_id!("JEEAN5gxkHwMSQwuPrzRWyT2kWgJja4WeysbtXf8sbX2");

#[program]
pub mod workspace {
    use super::*;

    // max_supply: u64, Maximum token supply (0 = unlimited), 1000000000000000 = 1B tokens
    // mint_rate_limit: u64, Max tokens mintable per transaction, 1000000000 = 1000 tokens
    // Token amounts: 1e6 format (6 decimals), Ex: 1000000 = 1 BEAVCOIN
    pub fn initialize_config(
        ctx: Context<InitializeConfig>,
        max_supply: u64,
        mint_rate_limit: u64,
    ) -> Result<()> {
        let config = &mut ctx.accounts.config;
        config.bump = ctx.bumps.config;
        config.authority = ctx.accounts.authority.key();
        config.mint = ctx.accounts.mint.key();
        config.is_active = true;
        config.is_paused = false;
        config.version = 1;
        config.max_supply = max_supply;
        config.mint_rate_limit = mint_rate_limit;
        config.total_minted = 0;
        config.total_burned = 0;
        Ok(())
    }

    pub fn mint_tokens(ctx: Context<MintTokens>, amount: u64) -> Result<()> {
        let config = &ctx.accounts.config;

        require!(config.is_active && !config.is_paused, ErrorCode::ConfigInactive);
        require!(amount > 0, ErrorCode::InvalidAmount);
        require!(amount <= config.mint_rate_limit, ErrorCode::ExceedsMintRateLimit);

        if config.max_supply > 0 {
            let new_total = config.total_minted
                .checked_add(amount)
                .ok_or(ErrorCode::MathOverflow)?;
            let net_supply = new_total
                .checked_sub(config.total_burned)
                .ok_or(ErrorCode::MathOverflow)?;
            require!(net_supply <= config.max_supply, ErrorCode::ExceedsMaxSupply);
        }

        let authority_key = ctx.accounts.authority.key();
        let bump_arr = [ctx.bumps.mint_authority];
        let seeds = &[b"mint_authority", authority_key.as_ref(), &bump_arr];
        let signer_seeds: &[&[&[u8]]] = &[seeds];

        token::mint_to(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                MintTo {
                    mint: ctx.accounts.mint.to_account_info(),
                    to: ctx.accounts.recipient_token.to_account_info(),
                    authority: ctx.accounts.mint_authority.to_account_info(),
                },
                signer_seeds,
            ),
            amount,
        )?;

        let config = &mut ctx.accounts.config;
        config.total_minted = config.total_minted
            .checked_add(amount)
            .ok_or(ErrorCode::MathOverflow)?;

        Ok(())
    }

    pub fn burn_tokens(ctx: Context<BurnTokens>, amount: u64) -> Result<()> {
        let config = &ctx.accounts.config;
        require!(config.is_active && !config.is_paused, ErrorCode::ConfigInactive);
        require!(amount > 0, ErrorCode::InvalidAmount);

        token::burn(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Burn {
                    mint: ctx.accounts.mint.to_account_info(),
                    from: ctx.accounts.user_token.to_account_info(),
                    authority: ctx.accounts.user.to_account_info(),
                },
            ),
            amount,
        )?;

        let config = &mut ctx.accounts.config;
        config.total_burned = config.total_burned
            .checked_add(amount)
            .ok_or(ErrorCode::MathOverflow)?;

        Ok(())
    }

    pub fn transfer_tokens(ctx: Context<TransferTokens>, amount: u64) -> Result<()> {
        let config = &ctx.accounts.config;
        require!(config.is_active && !config.is_paused, ErrorCode::ConfigInactive);
        require!(amount > 0, ErrorCode::InvalidAmount);

        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.sender_token.to_account_info(),
                    to: ctx.accounts.recipient_token.to_account_info(),
                    authority: ctx.accounts.sender.to_account_info(),
                },
            ),
            amount,
        )?;

        Ok(())
    }

    pub fn stake_tokens(ctx: Context<StakeTokens>, amount: u64) -> Result<()> {
        let config = &ctx.accounts.config;
        require!(config.is_active && !config.is_paused, ErrorCode::ConfigInactive);
        require!(amount > 0, ErrorCode::InvalidAmount);

        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.user_token.to_account_info(),
                    to: ctx.accounts.vault.to_account_info(),
                    authority: ctx.accounts.user.to_account_info(),
                },
            ),
            amount,
        )?;

        let stake = &mut ctx.accounts.stake;
        stake.bump = ctx.bumps.stake;
        stake.user = ctx.accounts.user.key();
        stake.amount = stake.amount
            .checked_add(amount)
            .ok_or(ErrorCode::MathOverflow)?;
        stake.staked_at = Clock::get()?.unix_timestamp;

        Ok(())
    }

    pub fn unstake_tokens(ctx: Context<UnstakeTokens>, amount: u64) -> Result<()> {
        let config = &ctx.accounts.config;
        require!(config.is_active, ErrorCode::ConfigInactive);
        require!(amount > 0, ErrorCode::InvalidAmount);

        let stake = &ctx.accounts.stake;
        require!(stake.amount >= amount, ErrorCode::InsufficientFunds);

        let authority_key = ctx.accounts.config.authority;
        let mint_key = ctx.accounts.mint.key();
        let bump_arr = [ctx.bumps.vault];
        let seeds = &[b"vault", authority_key.as_ref(), mint_key.as_ref(), &bump_arr];
        let signer_seeds: &[&[&[u8]]] = &[seeds];

        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.vault.to_account_info(),
                    to: ctx.accounts.user_token.to_account_info(),
                    authority: ctx.accounts.vault.to_account_info(),
                },
                signer_seeds,
            ),
            amount,
        )?;

        let stake = &mut ctx.accounts.stake;
        stake.amount = stake.amount
            .checked_sub(amount)
            .ok_or(ErrorCode::MathOverflow)?;

        Ok(())
    }

    pub fn freeze_player(ctx: Context<FreezePlayer>) -> Result<()> {
        let config = &ctx.accounts.config;
        require!(config.is_active, ErrorCode::ConfigInactive);

        let authority_key = ctx.accounts.authority.key();
        let bump_arr = [ctx.bumps.mint_authority];
        let seeds = &[b"mint_authority", authority_key.as_ref(), &bump_arr];
        let signer_seeds: &[&[&[u8]]] = &[seeds];

        token::freeze_account(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                FreezeAccount {
                    account: ctx.accounts.player_token.to_account_info(),
                    mint: ctx.accounts.mint.to_account_info(),
                    authority: ctx.accounts.mint_authority.to_account_info(),
                },
                signer_seeds,
            ),
        )?;

        Ok(())
    }

    pub fn thaw_player(ctx: Context<ThawPlayer>) -> Result<()> {
        let config = &ctx.accounts.config;
        require!(config.is_active, ErrorCode::ConfigInactive);

        let authority_key = ctx.accounts.authority.key();
        let bump_arr = [ctx.bumps.mint_authority];
        let seeds = &[b"mint_authority", authority_key.as_ref(), &bump_arr];
        let signer_seeds: &[&[&[u8]]] = &[seeds];

        token::thaw_account(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                ThawAccount {
                    account: ctx.accounts.player_token.to_account_info(),
                    mint: ctx.accounts.mint.to_account_info(),
                    authority: ctx.accounts.mint_authority.to_account_info(),
                },
                signer_seeds,
            ),
        )?;

        Ok(())
    }

    pub fn update_config(
        ctx: Context<UpdateConfig>,
        max_supply: Option<u64>,
        mint_rate_limit: Option<u64>,
        is_paused: Option<bool>,
    ) -> Result<()> {
        let config = &mut ctx.accounts.config;

        if let Some(supply) = max_supply {
            config.max_supply = supply;
        }
        if let Some(limit) = mint_rate_limit {
            config.mint_rate_limit = limit;
        }
        if let Some(paused) = is_paused {
            config.is_paused = paused;
        }

        Ok(())
    }
}

// ── Account Structs ──

#[account]
pub struct Config {
    pub bump: u8,
    pub authority: Pubkey,
    pub mint: Pubkey,
    pub is_active: bool,
    pub is_paused: bool,
    pub version: u8,
    pub max_supply: u64,
    pub mint_rate_limit: u64,
    pub total_minted: u64,
    pub total_burned: u64,
}

impl Config {
    pub const LEN: usize = 1 + 32 + 32 + 1 + 1 + 1 + 8 + 8 + 8 + 8;
}

#[account]
pub struct Stake {
    pub bump: u8,
    pub user: Pubkey,
    pub amount: u64,
    pub staked_at: i64,
}

impl Stake {
    pub const LEN: usize = 1 + 32 + 8 + 8;
}

// ── Context Structs ──

#[derive(Accounts)]
pub struct InitializeConfig<'info> {
    #[account(
        init,
        seeds = [b"config", authority.key().as_ref()],
        bump,
        payer = authority,
        space = 8 + Config::LEN,
    )]
    pub config: Account<'info, Config>,

    #[account(
        init,
        seeds = [b"beavcoin_mint", authority.key().as_ref()],
        bump,
        payer = authority,
        mint::decimals = 6,
        mint::authority = mint_authority,
        mint::freeze_authority = mint_authority,
    )]
    pub mint: Account<'info, Mint>,

    /// CHECK: PDA used as mint/freeze authority
    #[account(
        seeds = [b"mint_authority", authority.key().as_ref()],
        bump,
    )]
    pub mint_authority: UncheckedAccount<'info>,

    #[account(mut)]
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct MintTokens<'info> {
    #[account(
        mut,
        seeds = [b"config", authority.key().as_ref()],
        bump = config.bump,
        has_one = authority @ ErrorCode::Unauthorized,
        has_one = mint @ ErrorCode::InvalidMint,
    )]
    pub config: Account<'info, Config>,

    #[account(mut)]
    pub mint: Account<'info, Mint>,

    /// CHECK: PDA mint authority
    #[account(
        seeds = [b"mint_authority", authority.key().as_ref()],
        bump,
    )]
    pub mint_authority: UncheckedAccount<'info>,

    #[account(
        mut,
        constraint = recipient_token.mint == mint.key() @ ErrorCode::InvalidMint,
    )]
    pub recipient_token: Account<'info, TokenAccount>,

    #[account(mut)]
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct BurnTokens<'info> {
    #[account(
        mut,
        seeds = [b"config", config.authority.as_ref()],
        bump = config.bump,
        has_one = mint @ ErrorCode::InvalidMint,
    )]
    pub config: Account<'info, Config>,

    #[account(mut)]
    pub mint: Account<'info, Mint>,

    #[account(
        mut,
        constraint = user_token.mint == mint.key() @ ErrorCode::InvalidMint,
        constraint = user_token.owner == user.key() @ ErrorCode::Unauthorized,
    )]
    pub user_token: Account<'info, TokenAccount>,

    #[account(mut)]
    pub user: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct TransferTokens<'info> {
    #[account(
        seeds = [b"config", config.authority.as_ref()],
        bump = config.bump,
        has_one = mint @ ErrorCode::InvalidMint,
    )]
    pub config: Account<'info, Config>,

    pub mint: Account<'info, Mint>,

    #[account(
        mut,
        constraint = sender_token.mint == mint.key() @ ErrorCode::InvalidMint,
        constraint = sender_token.owner == sender.key() @ ErrorCode::Unauthorized,
    )]
    pub sender_token: Account<'info, TokenAccount>,

    #[account(
        mut,
        constraint = recipient_token.mint == mint.key() @ ErrorCode::InvalidMint,
    )]
    pub recipient_token: Account<'info, TokenAccount>,

    #[account(mut)]
    pub sender: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct StakeTokens<'info> {
    #[account(
        seeds = [b"config", config.authority.as_ref()],
        bump = config.bump,
        has_one = mint @ ErrorCode::InvalidMint,
    )]
    pub config: Account<'info, Config>,

    pub mint: Account<'info, Mint>,

    #[account(
        init_if_needed,
        seeds = [b"stake", user.key().as_ref()],
        bump,
        payer = user,
        space = 8 + Stake::LEN,
    )]
    pub stake: Account<'info, Stake>,

    #[account(
        mut,
        constraint = user_token.mint == mint.key() @ ErrorCode::InvalidMint,
        constraint = user_token.owner == user.key() @ ErrorCode::Unauthorized,
    )]
    pub user_token: Account<'info, TokenAccount>,

    #[account(
        init_if_needed,
        seeds = [b"vault", config.authority.as_ref(), mint.key().as_ref()],
        bump,
        payer = user,
        token::mint = mint,
        token::authority = vault,
    )]
    pub vault: Account<'info, TokenAccount>,

    #[account(mut)]
    pub user: Signer<'info>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct UnstakeTokens<'info> {
    #[account(
        seeds = [b"config", config.authority.as_ref()],
        bump = config.bump,
        has_one = mint @ ErrorCode::InvalidMint,
    )]
    pub config: Account<'info, Config>,

    pub mint: Account<'info, Mint>,

    #[account(
        mut,
        seeds = [b"stake", user.key().as_ref()],
        bump = stake.bump,
        constraint = stake.user == user.key() @ ErrorCode::Unauthorized,
    )]
    pub stake: Account<'info, Stake>,

    #[account(
        mut,
        constraint = user_token.mint == mint.key() @ ErrorCode::InvalidMint,
        constraint = user_token.owner == user.key() @ ErrorCode::Unauthorized,
    )]
    pub user_token: Account<'info, TokenAccount>,

    #[account(
        mut,
        seeds = [b"vault", config.authority.as_ref(), mint.key().as_ref()],
        bump,
        token::mint = mint,
        token::authority = vault,
    )]
    pub vault: Account<'info, TokenAccount>,

    #[account(mut)]
    pub user: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct FreezePlayer<'info> {
    #[account(
        seeds = [b"config", authority.key().as_ref()],
        bump = config.bump,
        has_one = authority @ ErrorCode::Unauthorized,
        has_one = mint @ ErrorCode::InvalidMint,
    )]
    pub config: Account<'info, Config>,

    pub mint: Account<'info, Mint>,

    /// CHECK: PDA mint authority for freeze
    #[account(
        seeds = [b"mint_authority", authority.key().as_ref()],
        bump,
    )]
    pub mint_authority: UncheckedAccount<'info>,

    #[account(
        mut,
        constraint = player_token.mint == mint.key() @ ErrorCode::InvalidMint,
    )]
    pub player_token: Account<'info, TokenAccount>,

    #[account(mut)]
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ThawPlayer<'info> {
    #[account(
        seeds = [b"config", authority.key().as_ref()],
        bump = config.bump,
        has_one = authority @ ErrorCode::Unauthorized,
        has_one = mint @ ErrorCode::InvalidMint,
    )]
    pub config: Account<'info, Config>,

    pub mint: Account<'info, Mint>,

    /// CHECK: PDA mint authority for thaw
    #[account(
        seeds = [b"mint_authority", authority.key().as_ref()],
        bump,
    )]
    pub mint_authority: UncheckedAccount<'info>,

    #[account(
        mut,
        constraint = player_token.mint == mint.key() @ ErrorCode::InvalidMint,
    )]
    pub player_token: Account<'info, TokenAccount>,

    #[account(mut)]
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct UpdateConfig<'info> {
    #[account(
        mut,
        seeds = [b"config", authority.key().as_ref()],
        bump = config.bump,
        has_one = authority @ ErrorCode::Unauthorized,
    )]
    pub config: Account<'info, Config>,

    #[account(mut)]
    pub authority: Signer<'info>,
}

// ── Error Codes ──

#[error_code]
pub enum ErrorCode {
    #[msg("Math overflow occurred")]
    MathOverflow,
    #[msg("Insufficient funds")]
    InsufficientFunds,
    #[msg("Unauthorized access")]
    Unauthorized,
    #[msg("Config is inactive or paused")]
    ConfigInactive,
    #[msg("Invalid amount")]
    InvalidAmount,
    #[msg("Invalid mint")]
    InvalidMint,
    #[msg("Exceeds maximum supply")]
    ExceedsMaxSupply,
    #[msg("Exceeds mint rate limit per transaction")]
    ExceedsMintRateLimit,
}   