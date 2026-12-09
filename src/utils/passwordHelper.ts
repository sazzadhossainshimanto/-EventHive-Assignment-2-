import bcrypt from 'bcrypt';

const passwordHash = async (plainPassword: string)=>{

    return await bcrypt.hash(plainPassword, 10);
};

const passwordCompare = async (plainPassword: string, hashedPassword: string) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
}

export const passwordHelper = {
    passwordHash,
    passwordCompare
}