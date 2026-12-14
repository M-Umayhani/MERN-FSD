const router = require("express").Router();
const users = require("../controller/userController");
const { protect, authorizeRoles, ownProfileOrAdmin } = require("../middleware/authMiddleware");

router.get("/", protect, authorizeRoles("ADMIN"), users.getAll);
router.get("/:id", protect, ownProfileOrAdmin, users.getOne);
router.patch("/:id", protect, ownProfileOrAdmin, users.update);
router.delete("/:id", protect, authorizeRoles("ADMIN"), users.remove);

module.exports = router;