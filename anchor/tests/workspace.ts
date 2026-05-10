import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Workspace } from "../../app/generated/workspace/workspace";
import { expect } from "chai";
import {
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  createAssociatedTokenAccountInstruction,
  getAssociatedTokenAddress,
  getAccount,
} from "@solana/spl-token";
import {
  PublicKey,
  SystemProgram,
  Keypair,
  LAMPORTS_PER_SOL,
  Transaction,
} from "@solana/web3.js";
import { BN } from "@coral-xyz/anchor";

describe("BEAVCOIN Game Token", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.workspace as Program<Workspace>;

  const authority = Keypair.generate();
  const player1 = Keypair.generate();
  const player2 = Keypair.generate();

  let configPDA: PublicKey;
  let mintPDA: PublicKey;
  let mintAuthorityPDA: PublicKey;
  let vaultPDA: PublicKey;
  let player1Token: PublicKey;
  let player2Token: PublicKey;

  const MAX_SUPPLY = new BN(1_000_000_000_000_000);
  const MINT_RATE_LIMIT = new BN(1_000_000_000);

  before(async () => {
    const accounts = [authority, player1, player2];
    for (const acc of accounts) {
      await provider.connection.confirmTransaction(
        await provider.connection.requestAirdrop(
          acc.publicKey,
          100 * LAMPORTS_PER_SOL
        )
      );
    }

    [configPDA] = PublicKey.findProgramAddressSync(
      [Buffer.from("config"), authority.publicKey.toBuffer()],
      program.programId
    );

    [mintPDA] = PublicKey.findProgramAddressSync(
      [Buffer.from("beavcoin_mint"), authority.publicKey.toBuffer()],
      program.programId
    );

    [mintAuthorityPDA] = PublicKey.findProgramAddressSync(
      [Buffer.from("mint_authority"), authority.publicKey.toBuffer()],
      program.programId
    );

    [vaultPDA] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("vault"),
        authority.publicKey.toBuffer(),
        mintPDA.toBuffer(),
      ],
      program.programId
    );

    player1Token = await getAssociatedTokenAddress(
      mintPDA,
      player1.publicKey
    );

    player2Token = await getAssociatedTokenAddress(
      mintPDA,
      player2.publicKey
    );
  });

  it("Initialize Config - creates BEAVCOIN mint and config", async () => {
    await program.methods
      .initializeConfig(MAX_SUPPLY, MINT_RATE_LIMIT)
      .accountsStrict({
        config: configPDA,
        mint: mintPDA,
        mintAuthority: mintAuthorityPDA,
        authority: authority.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: anchor.web3.SYSVAR_RENT_PUBKEY,
      })
      .signers([authority])
      .rpc();

    const config = await program.account.config.fetch(configPDA);
    expect(config.isActive).to.be.true;
    expect(config.isPaused).to.be.false;
    expect(config.authority.toBase58()).to.equal(
      authority.publicKey.toBase58()
    );
    expect(config.mint.toBase58()).to.equal(mintPDA.toBase58());
    expect(Number(config.maxSupply.toString())).to.equal(
      Number(MAX_SUPPLY.toString())
    );
    expect(Number(config.mintRateLimit.toString())).to.equal(
      Number(MINT_RATE_LIMIT.toString())
    );
    expect(Number(config.totalMinted.toString())).to.equal(0);
    expect(Number(config.totalBurned.toString())).to.equal(0);
    expect(config.version).to.equal(1);
  });

  it("Mint tokens - battle reward to player1", async () => {
    const createAtaIx = createAssociatedTokenAccountInstruction(
      authority.publicKey,
      player1Token,
      player1.publicKey,
      mintPDA
    );
    const tx = new Transaction().add(createAtaIx);
    await provider.sendAndConfirm(tx, [authority]);

    const rewardAmount = new BN(10_000_000);

    await program.methods
      .mintTokens(rewardAmount)
      .accountsStrict({
        config: configPDA,
        mint: mintPDA,
        mintAuthority: mintAuthorityPDA,
        recipientToken: player1Token,
        authority: authority.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([authority])
      .rpc();

    const tokenAccount = await getAccount(provider.connection, player1Token);
    expect(Number(tokenAccount.amount)).to.equal(10_000_000);

    const config = await program.account.config.fetch(configPDA);
    expect(Number(config.totalMinted.toString())).to.equal(10_000_000);
  });

  it("Mint tokens - quest reward to player1", async () => {
    const questReward = new BN(50_000_000);

    await program.methods
      .mintTokens(questReward)
      .accountsStrict({
        config: configPDA,
        mint: mintPDA,
        mintAuthority: mintAuthorityPDA,
        recipientToken: player1Token,
        authority: authority.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([authority])
      .rpc();

    const tokenAccount = await getAccount(provider.connection, player1Token);
    expect(Number(tokenAccount.amount)).to.equal(60_000_000);

    const config = await program.account.config.fetch(configPDA);
    expect(Number(config.totalMinted.toString())).to.equal(60_000_000);
  });

  it("Burn tokens - player1 buys item from shop", async () => {
    const burnAmount = new BN(15_000_000);

    await program.methods
      .burnTokens(burnAmount)
      .accountsStrict({
        config: configPDA,
        mint: mintPDA,
        userToken: player1Token,
        user: player1.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([player1])
      .rpc();

    const tokenAccount = await getAccount(provider.connection, player1Token);
    expect(Number(tokenAccount.amount)).to.equal(45_000_000);

    const config = await program.account.config.fetch(configPDA);
    expect(Number(config.totalBurned.toString())).to.equal(15_000_000);
  });

  it("Transfer tokens - player1 sends to player2", async () => {
    const createAtaIx = createAssociatedTokenAccountInstruction(
      authority.publicKey,
      player2Token,
      player2.publicKey,
      mintPDA
    );
    const tx = new Transaction().add(createAtaIx);
    await provider.sendAndConfirm(tx, [authority]);

    const transferAmount = new BN(20_000_000);

    await program.methods
      .transferTokens(transferAmount)
      .accountsStrict({
        config: configPDA,
        mint: mintPDA,
        senderToken: player1Token,
        recipientToken: player2Token,
        sender: player1.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([player1])
      .rpc();

    const p1Account = await getAccount(provider.connection, player1Token);
    expect(Number(p1Account.amount)).to.equal(25_000_000);

    const p2Account = await getAccount(provider.connection, player2Token);
    expect(Number(p2Account.amount)).to.equal(20_000_000);
  });

  it("Stake tokens - player1 stakes BEAVCOIN", async () => {
    const [stakePDA] = PublicKey.findProgramAddressSync(
      [Buffer.from("stake"), player1.publicKey.toBuffer()],
      program.programId
    );

    const stakeAmount = new BN(10_000_000);

    await program.methods
      .stakeTokens(stakeAmount)
      .accountsStrict({
        config: configPDA,
        mint: mintPDA,
        stake: stakePDA,
        userToken: player1Token,
        vault: vaultPDA,
        user: player1.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: SystemProgram.programId,
        rent: anchor.web3.SYSVAR_RENT_PUBKEY,
      })
      .signers([player1])
      .rpc();

    const stakeAccount = await program.account.stake.fetch(stakePDA);
    expect(Number(stakeAccount.amount.toString())).to.equal(10_000_000);
    expect(stakeAccount.user.toBase58()).to.equal(player1.publicKey.toBase58());

    const p1Account = await getAccount(provider.connection, player1Token);
    expect(Number(p1Account.amount)).to.equal(15_000_000);

    const vaultAccount = await getAccount(provider.connection, vaultPDA);
    expect(Number(vaultAccount.amount)).to.equal(10_000_000);
  });

  it("Unstake tokens - player1 withdraws from vault", async () => {
    const [stakePDA] = PublicKey.findProgramAddressSync(
      [Buffer.from("stake"), player1.publicKey.toBuffer()],
      program.programId
    );

    const unstakeAmount = new BN(5_000_000);

    await program.methods
      .unstakeTokens(unstakeAmount)
      .accountsStrict({
        config: configPDA,
        mint: mintPDA,
        stake: stakePDA,
        userToken: player1Token,
        vault: vaultPDA,
        user: player1.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([player1])
      .rpc();

    const stakeAccount = await program.account.stake.fetch(stakePDA);
    expect(Number(stakeAccount.amount.toString())).to.equal(5_000_000);

    const p1Account = await getAccount(provider.connection, player1Token);
    expect(Number(p1Account.amount)).to.equal(20_000_000);
  });

  it("Freeze and Thaw player account", async () => {
    await program.methods
      .freezePlayer()
      .accountsStrict({
        config: configPDA,
        mint: mintPDA,
        mintAuthority: mintAuthorityPDA,
        playerToken: player2Token,
        authority: authority.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([authority])
      .rpc();

    const frozenAccount = await getAccount(provider.connection, player2Token);
    expect(frozenAccount.isFrozen).to.be.true;

    await program.methods
      .thawPlayer()
      .accountsStrict({
        config: configPDA,
        mint: mintPDA,
        mintAuthority: mintAuthorityPDA,
        playerToken: player2Token,
        authority: authority.publicKey,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .signers([authority])
      .rpc();

    const thawedAccount = await getAccount(provider.connection, player2Token);
    expect(thawedAccount.isFrozen).to.be.false;
  });

  it("Update config - pause and unpause", async () => {
    await program.methods
      .updateConfig(null, null, true)
      .accountsStrict({
        config: configPDA,
        authority: authority.publicKey,
      })
      .signers([authority])
      .rpc();

    let config = await program.account.config.fetch(configPDA);
    expect(config.isPaused).to.be.true;

    await program.methods
      .updateConfig(null, null, false)
      .accountsStrict({
        config: configPDA,
        authority: authority.publicKey,
      })
      .signers([authority])
      .rpc();

    config = await program.account.config.fetch(configPDA);
    expect(config.isPaused).to.be.false;
  });

  it("Fails to mint when paused", async () => {
    await program.methods
      .updateConfig(null, null, true)
      .accountsStrict({
        config: configPDA,
        authority: authority.publicKey,
      })
      .signers([authority])
      .rpc();

    try {
      await program.methods
        .mintTokens(new BN(1_000_000))
        .accountsStrict({
          config: configPDA,
          mint: mintPDA,
          mintAuthority: mintAuthorityPDA,
          recipientToken: player1Token,
          authority: authority.publicKey,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .signers([authority])
        .rpc();
      expect.fail("Should have thrown");
    } catch (error: any) {
      expect(error.message).to.include("ConfigInactive");
    }

    await program.methods
      .updateConfig(null, null, false)
      .accountsStrict({
        config: configPDA,
        authority: authority.publicKey,
      })
      .signers([authority])
      .rpc();
  });

  it("Fails to mint exceeding rate limit", async () => {
    const excessiveAmount = new BN(2_000_000_000);

    try {
      await program.methods
        .mintTokens(excessiveAmount)
        .accountsStrict({
          config: configPDA,
          mint: mintPDA,
          mintAuthority: mintAuthorityPDA,
          recipientToken: player1Token,
          authority: authority.publicKey,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .signers([authority])
        .rpc();
      expect.fail("Should have thrown");
    } catch (error: any) {
      expect(error.message).to.include("ExceedsMintRateLimit");
    }
  });

  it("Fails to mint with zero amount", async () => {
    try {
      await program.methods
        .mintTokens(new BN(0))
        .accountsStrict({
          config: configPDA,
          mint: mintPDA,
          mintAuthority: mintAuthorityPDA,
          recipientToken: player1Token,
          authority: authority.publicKey,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .signers([authority])
        .rpc();
      expect.fail("Should have thrown");
    } catch (error: any) {
      expect(error.message).to.include("InvalidAmount");
    }
  });

  it("Fails to burn with zero amount", async () => {
    try {
      await program.methods
        .burnTokens(new BN(0))
        .accountsStrict({
          config: configPDA,
          mint: mintPDA,
          userToken: player1Token,
          user: player1.publicKey,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .signers([player1])
        .rpc();
      expect.fail("Should have thrown");
    } catch (error: any) {
      expect(error.message).to.include("InvalidAmount");
    }
  });

  it("Update config - change mint rate limit", async () => {
    const newLimit = new BN(5_000_000_000);

    await program.methods
      .updateConfig(null, newLimit, null)
      .accountsStrict({
        config: configPDA,
        authority: authority.publicKey,
      })
      .signers([authority])
      .rpc();

    const config = await program.account.config.fetch(configPDA);
    expect(Number(config.mintRateLimit.toString())).to.equal(
      Number(newLimit.toString())
    );
  });
});