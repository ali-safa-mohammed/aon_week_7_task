const prisma = require("../db");
const dayjs = require("dayjs");
const jwt = require("jsonwebtoken");

const getAllAdmins = async () => {
  let admin = await prisma.admin.findMany();
  return admin;
};

const getAdminById = async (id) => {
  let admin = await prisma.admin.findUnique({
    where: {
      id,
    },
  });
  return admin;
};

const insertAdmin = async (formData) => {
  let admin = await prisma.admin.create({
    data: formData,
  });
  return admin;
};

const deleteAdmin = async (id) => {
  let admin = await prisma.admin.delete({
    where: {
      id,
    },
  });
  return admin;
};

function generateOtp(length = 6) {
  const digits = "0123456789";
  let otp = "";
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
}

const createOtp = async (phone) => {
  const admin = await prisma.admin.upsert({
    where: {
      phone,
    },
    update: {},
    create: {
      phone,
    },
  });

  let newOtp = generateOtp();

  await prisma.admin.update({
    where: {
      id: admin.id,
    },
    data: {
      otp: newOtp,
      otpCreatedAt: dayjs(),
    },
  });

  return { success: true };
};

const verifyOtp = async (phone, otp) => {
  //find admin by phone
  // chack otp
  // check otpCreatedAt
  // reset otp and otpCreatedAt
  // create token and retun it
  try {
    // 1. Find admin by phone
    const admin = await prisma.admin.findUnique({
      where: {
        phone,
      },
    });

    if (!admin) {
      return { success: false, error: "Admin not found." };
    }

    // 2. Check if a valid OTP exists and if it matches
    if (!admin.otp || admin.otp !== otp) {
      return { success: false, error: "Invalid OTP." };
    }

    // 3. Check if OTP is expired (e.g., 5 minutes)
    const otpTime = dayjs(admin.otpCreatedAt);
    const now = dayjs();
    const otpValidityMinutes = 5;

    if (now.diff(otpTime, "minute") > otpValidityMinutes) {
      // OTP is expired. Clear it from the DB for security.
      await prisma.admin.update({
        where: { id: admin.id },
        data: { otp: null, otpCreatedAt: null },
      });
      return { success: false, error: "OTP expired." };
    }

    // 4. OTP is valid! Reset it immediately so it can't be reused.
    await prisma.admin.update({
      where: { id: admin.id },
      data: {
        otp: null,
        otpCreatedAt: null,
        active:true,
      },
    });

    // 5. Create a JWT token
    const secret = process.env.JWT_SECRET;

    const token = jwt.sign(
      { adminId: admin.id, phone: admin.phone }, // Payload: Data to store in the token
      secret, // Secret Key
      { expiresIn: "7d" } // Token expiration
    );

    // Return the token to the client
    return { success: true, token };
  } catch (error) {
    console.error("Error in verifyOtp:", error);
    return { success: false, error: "An internal server error occurred." };
  }
};

module.exports = {
  getAllAdmins,
  getAdminById,
  insertAdmin,
  deleteAdmin,
  createOtp,
  verifyOtp,
};
