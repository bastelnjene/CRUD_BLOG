import prisma from "../lib/prisma.js";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { HttpCode } from "../core/constants/index.js";
import { v4 as uuidv4 } from "uuid";

const generateAccessToken = (user) =>{
    return jwt.sign({
        id: user.id,
        role: user.role},
        process.env.JWT_ACCESS_SECRET,
        {expiresIn: '15m'}
    )       
}

const generateRefreshToken = (user) =>{
    return jwt.sign({
        id: user.id},
        process.env.JWT_REFRESH_SECRET,
        {expiresIn: '7d'}
    )       
}



const authController = {

    signup: async (req, res) => {
        try {
            const {email, password, name, role} = req.body

            if (!email || !password ||!name) {
                res.status(HttpCode.BAD_REQUEST).json({message: 'email ou password requis'})
            }
            const emailExist = await prisma.user.findUnique({
                where: {
                    email
                }
            }) 
            if (emailExist) {
                res.status(HttpCode.BAD_REQUEST).json({message: 'cet email existe deja'})
            }

            const hashPassword = await bcrypt.hash(password, 10)
            const newUser = await prisma.user.create({
                data: {
                    id: uuidv4(),
                    email,
                    password: hashPassword,
                    name,
                    role: role || "USER"
                }
            })

            res.status(HttpCode.CREATED).json({message: 'Utilisateur cree avec succes', newUser})

        } catch (error) {
            return res.status(HttpCode.INTERNAL_SERVER_ERROR).json({ error: "Erreur lors de la creation du l'utilisateur" });
        }


    },

    login: async (req, res) => {
        try {
            const {email, password} = req.body
            if (!email || !password) {
                 res.status(HttpCode.BAD_REQUEST).json({message: 'email ou password requis'})
            }

            const user = await prisma.user.findUnique({where:{email}})
            if (!user) {
                res.status(HttpCode.NOT_FOUND).json({message: 'utilisateur introuvable'})
            }

            const verifyPassword = await bcrypt.compare(password, user.password)
            if (!verifyPassword) {
                res.status(HttpCode.NOT_FOUND).json({message: 'password incorrecte'})
            }

            const accesToken = generateAccessToken(user)
            const refreshToken = generateRefreshToken(user)

            await prisma.user.update({
                where: {id: user.id},
                data: {refreshToken}
            })



            res.status(HttpCode.OK).json({
                message: 'Connexion reussie', 
                token: accesToken,
                refreshToken: refreshToken,
                user: {id: user.id, email: user.email, role: user.role}
            })

        } catch (error) {
            return res.status(HttpCode.INTERNAL_SERVER_ERROR).json({ error: "Erreur lors de la creation du l'utilisateur" });
        }
    }
    
}

export default authController
