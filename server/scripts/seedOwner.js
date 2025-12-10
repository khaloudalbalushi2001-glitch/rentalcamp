// server/scripts/seedOwner.js

import User from "../models/User.js";

const FIXED_OWNER_EMAIL = "Khaloud@gmail.com";
const FIXED_OWNER_PASSWORD = "Owner@123"; // has special character
const FIXED_OWNER_NAME = "Camping Owner";

export const seedOwnerIfNeeded = async () => {
  try {
   

    const existingOwner = await User.findOne({
      email: FIXED_OWNER_EMAIL,
      role: "owner",
    });

    if (existingOwner) {
    
      return;
    }

    const newOwner = await User.create({
      name: FIXED_OWNER_NAME,
      email: FIXED_OWNER_EMAIL,
      password: FIXED_OWNER_PASSWORD,
      role: "owner",
    });

   
  } catch (err) {
    console.error("❌ Error in seedOwnerIfNeeded:", err);
  }
};
