import {createMint} from "@solana/spl-token";
import {Keypair, Connection, PublicKey, clusterApiUrl} from "@solana/web3.js";
import cluster from "cluster";
import fs from "fs";

const connection = new Connection(
    clusterApiUrl("devnet"),
    "confirmed"
);

    