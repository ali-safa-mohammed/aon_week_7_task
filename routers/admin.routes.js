const express = require("express");
const {
  getAllAdmins,
  getAdminById,
  insertAdmin,
  deleteAdmin,
  createOtp,
  verifyOtp,
  F,
} = require("../controllers/admin.controller");

const router = express.Router();

router.get("/getAll", async (req, res) => {
  let list = await getAllAdmins();
  res.json(list);
});
router.get("/getById/:id", async (req, res) => {
  let one = await getAdminById(req.params.id);
  res.json(one);
});

router.post("/add", async (req, res) => {
  const body = req.body;
  let result = await insertAdmin(body);
  res.json(result);
});

router.delete("/delete/:id", async (req, res) => {
  let result = await deleteAdmin(req.params.id);
  res.json(result);
});

router.post("/otp/generate", async (req, res) => {
  let phone = req.body.phone;
  let result = await createOtp(phone);
  res.json(result);
});
router.post("/otp/verify", async (req, res) => {
  let phone = req.body.phone;
  let otp = req.body.otp;
  let result = await verifyOtp(phone,otp);
  res.json(result);
});
module.exports = router;
