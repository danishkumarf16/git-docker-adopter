export const validate = (schema) => (req, res, next) => {
  try {
    const isQuerySchema = req.method === "GET" || req.method === "DELETE";
    const parsed = isQuerySchema ? schema.parse(req.query) : schema.parse(req.body);

    if (isQuerySchema) {
      // ✅ merge parsed values into req.query instead of overwriting
      Object.assign(req.query, parsed);
    } else {
      req.body = parsed;
    }

    next();
  } catch (e) {
    res.status(400).json({ success: false, error: e.errors?.[0]?.message || "Validation failed" });
  }
};
