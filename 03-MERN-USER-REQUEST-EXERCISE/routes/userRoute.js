const router = require("express").Router();
const users = require("../controller/userController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const admin = [protect, authorizeRoles("ADMIN")];

router.get("/", admin, users.getAll);
router.get("/:id", admin, users.getOne);
router.get("/:id/requests", admin, users.getRequests);
router.delete("/:id", admin, users.remove);

module.exports = router;
