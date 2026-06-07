import { asyncHandler } from "../../shared/middleware/asyncHandler.js";
import { getDashboardSummary } from "./dashboard.service.js";

export const getSummary = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.teacher);
  res.json({ success: true, data: { summary } });
});
