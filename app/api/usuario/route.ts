import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";


export async function GET() {

    try {

        const usuarios = await prisma.usuario.findMany();
        return NextResponse.json(usuarios);

    } catch (error) {
        return NextResponse.json({ error: "Error al obtener los usuario" }, { status: 500 });

    }
}

export async function POST( request: Request) {
    try{
        const body = await request.json();
        const {cedula, biometrica} = body;

        const newusuario = await prisma.usuario.create({
            data:{
                cedula,
                biometrica
            }
        })
        return NextResponse.json(newusuario);

    }catch(error){
        return NextResponse.json({ error: "Error al crear el usuario" }, { status: 500 });
    }


}