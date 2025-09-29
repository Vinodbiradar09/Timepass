import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { prisma } from "./prisma.js";
import dotenv from "dotenv";
dotenv.config();

const isPassworCorrect = async (plain: string, hash: string) => {
  return await bcrypt.compare(plain, hash);
};

const generateAccessToken = async (user: { id: string; email: string }) => {
  return jwt.sign(
    {
      id: user.id,
      email:user.email,
    },
    process.env.ACCESS_TOKEN_SECRET as string,
    {
      expiresIn: Number(process.env.ACCESS_TOKEN_EXPIRY!),
    }
  );
};

const generateRefreshToken = async (user : {id : string}) => {
    return jwt.sign(
        {
            id : user.id,
        },
        process.env.REFRESH_TOKEN_SECRET as string,
        {
            expiresIn :Number(process.env.REFRESH_TOKEN_EXPIRY!),
        }
    )
};

function parseDurationToMs(s: string) {
  const m = /^(\d+)([smhd])$/.exec(s);
  if (!m) {
    return 7 * 24 * 60 * 60 * 1000;
  }
  const value = Number(m[1]);
  const unit = m[2];
  switch (unit) {
    case "s": return value * 1000;
    case "m": return value * 60 * 1000;
    case "h": return value * 60 * 60 * 1000;
    case "d": return value * 24 * 60 * 60 * 1000;
    default: return value * 1000;
  }
}

const generateAccessAndRefreshTokens = async(userID : string)=>{
  console.log("userid is " ,userID);
  try {
    const expiresAt = new Date(Date.now() + parseDurationToMs(process.env.REFRESH_TOKEN_EXPIRES_IN || "7d"));
    if(!userID){
      throw new Error("user slug is required to generate the tokens");
    }
    const user = await prisma.user.findUnique({
      where : {
        id : userID,
      }
    })
    if(!user){
      throw new Error("user not found");
    }
    const accessToken = await generateAccessToken(user);
    const refreshToken = await generateRefreshToken(user);
    if(!accessToken || !refreshToken){
      throw new Error("failed to generate the tokens");
    }
    const userWithToken = await prisma.refreshToken.create({
      data : {
        token : refreshToken,
        userID : user.id,
        revoked : false,
        expiresAt,
      }
    })
    if(!userWithToken){
      throw new Error("failed to create the refresh token in the ")
    }
    return {accessToken , refreshToken};
  } catch (error : any) {
    throw new Error("something went wrong in generating the tokens" , error.message)
  }
}

export { isPassworCorrect, generateAccessToken, generateRefreshToken , generateAccessAndRefreshTokens };
