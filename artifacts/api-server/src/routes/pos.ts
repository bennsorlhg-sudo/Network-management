import { Router } from "express";
import { db, posPointsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

/* GET /api/pos — جلب كل نقاط البيع */
router.get("/pos", async (_req, res) => {
  try {
    const points = await db
      .select()
      .from(posPointsTable)
      .orderBy(posPointsTable.createdAt);
    res.json(points);
  } catch (err) {
    res.status(500).json({ error: "فشل في جلب البيانات" });
  }
});

/* POST /api/pos — إضافة نقطة بيع */
router.post("/pos", async (req, res) => {
  try {
    const { posName, ownerName, ownerPhone, location, mapsLink, debt } = req.body;
    if (!posName || !ownerName || !ownerPhone) {
      return res.status(400).json({ error: "الحقول المطلوبة: posName, ownerName, ownerPhone" });
    }
    const [point] = await db
      .insert(posPointsTable)
      .values({
        posName,
        ownerName,
        ownerPhone,
        location:  location  ?? "",
        mapsLink:  mapsLink  ?? "",
        debt:      Number(debt) || 0,
      })
      .returning();
    res.status(201).json(point);
  } catch (err) {
    res.status(500).json({ error: "فشل في الحفظ" });
  }
});

/* PUT /api/pos/:id — تعديل نقطة بيع */
router.put("/pos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { posName, ownerName, ownerPhone, location, mapsLink, debt } = req.body;
    const [point] = await db
      .update(posPointsTable)
      .set({
        posName,
        ownerName,
        ownerPhone,
        location:  location  ?? "",
        mapsLink:  mapsLink  ?? "",
        debt:      Number(debt) || 0,
        updatedAt: new Date(),
      })
      .where(eq(posPointsTable.id, id))
      .returning();
    if (!point) return res.status(404).json({ error: "النقطة غير موجودة" });
    res.json(point);
  } catch (err) {
    res.status(500).json({ error: "فشل في التعديل" });
  }
});

/* DELETE /api/pos/:id — حذف نقطة بيع */
router.delete("/pos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(posPointsTable).where(eq(posPointsTable.id, id));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "فشل في الحذف" });
  }
});

export default router;
