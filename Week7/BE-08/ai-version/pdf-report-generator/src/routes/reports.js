router.get("/:id/file", async (req, res, next) => {
  try {
    const filePath = await getReportFile(req.params.id);

    if (!filePath) {
      return res.status(404).json({
        error: "Report file not found"
      });
    }

    return res.download(
      filePath,
      `report-${req.params.id}.pdf`,
      (error) => {
        if (error && !res.headersSent) {
          next(error);
        }
      }
    );
  } catch (error) {
    next(error);
  }
});