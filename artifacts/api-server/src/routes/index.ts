import { Router, type IRouter } from "express";
import healthRouter from "./health";
import adminRouter from "./admin";
import comparisonRouter from "./comparisons";
import settingsRouter from "./settings";
import legalRouter from "./legal";

const router: IRouter = Router();

router.use(healthRouter);
router.use(adminRouter);
router.use(comparisonRouter);
router.use(settingsRouter);
router.use(legalRouter);

export default router;
