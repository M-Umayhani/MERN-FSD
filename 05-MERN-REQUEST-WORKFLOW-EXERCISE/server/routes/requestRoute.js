const router = require("express").Router();
const c = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const userOnly = authorizeRoles("USER");
const adminOnly = authorizeRoles("ADMIN");

router.post("/", protect, userOnly, c.create);
router.get("/my", protect, userOnly, c.getMine); // must stay above /:id
router.get("/", protect, adminOnly, c.getAll);
router.get("/:id", protect, c.getOne);
router.patch("/:id", protect, c.update);
router.patch("/:id/submit", protect, c.submit);
router.patch("/:id/cancel", protect, c.cancel);
router.patch("/:id/status", protect, adminOnly, c.decide);
router.delete("/:id", protect, c.discard);

module.exports = router;
