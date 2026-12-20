import fs from "fs/promises";
import path from "path";
import materialModel from "../models/materialModel.js";
import { uploadDirectory } from "../middleware/uploadMaterial.js";

const validateMaterial = (data) => {
  const requiredFields = ["name", "category", "unit"];

  for (const field of requiredFields) {
    if (typeof data[field] !== "string" || !data[field].trim()) {
      return `${field} wajib diisi.`;
    }
  }

  if (
    data.minimum_stock === undefined ||
    data.minimum_stock === null ||
    data.minimum_stock === "" ||
    !Number.isFinite(Number(data.minimum_stock)) ||
    Number(data.minimum_stock) < 0
  ) {
    return "minimum_stock harus berupa angka nol atau lebih.";
  }

  return null;
};

const getImagePath = (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith("/uploads/materials/")) {
    return null;
  }

  const filename = path.basename(imageUrl);
  return path.join(uploadDirectory, filename);
};

const removeImage = async (imageUrl) => {
  const imagePath = getImagePath(imageUrl);

  if (!imagePath) return;

  try {
    await fs.unlink(imagePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Remove material image error:", error);
    }
  }
};

const removeNewUpload = async (req) => {
  if (req.file) {
    await removeImage(`/uploads/materials/${req.file.filename}`);
  }
};

const getAllMaterials = async (req, res) => {
  try {
    const { search = "", status = "active" } = req.query;

    if (!["active", "inactive", "all"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Parameter status tidak valid.",
      });
    }

    const materials = await materialModel.findAll({ search, status });

    return res.status(200).json({
      success: true,
      message: "Data bahan baku berhasil diambil.",
      data: materials,
    });
  } catch (error) {
    console.error("Get materials error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat mengambil data bahan baku.",
    });
  }
};

const getMaterialById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID bahan baku tidak valid.",
      });
    }

    const material = await materialModel.findById(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Bahan baku tidak ditemukan.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Detail bahan baku berhasil diambil.",
      data: material,
    });
  } catch (error) {
    console.error("Get material detail error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat mengambil detail bahan baku.",
    });
  }
};

const createMaterial = async (req, res) => {
  try {
    const validationError = validateMaterial(req.body);

    if (validationError) {
      await removeNewUpload(req);

      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const data = {
      name: req.body.name.trim(),
      category: req.body.category.trim(),
      unit: req.body.unit.trim(),
      minimum_stock: Number(req.body.minimum_stock),
      description: req.body.description?.trim() || null,
      image: req.file ? `/uploads/materials/${req.file.filename}` : null,
    };

    const material = await materialModel.create(data);

    return res.status(201).json({
      success: true,
      message: "Bahan baku berhasil ditambahkan.",
      data: material,
    });
  } catch (error) {
    await removeNewUpload(req);
    console.error("Create material error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat menambahkan bahan baku.",
    });
  }
};

const updateMaterial = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      await removeNewUpload(req);

      return res.status(400).json({
        success: false,
        message: "ID bahan baku tidak valid.",
      });
    }

    const validationError = validateMaterial(req.body);

    if (validationError) {
      await removeNewUpload(req);

      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const existingMaterial = await materialModel.findById(id);

    if (!existingMaterial) {
      await removeNewUpload(req);

      return res.status(404).json({
        success: false,
        message: "Bahan baku tidak ditemukan.",
      });
    }

    const data = {
      name: req.body.name.trim(),
      category: req.body.category.trim(),
      unit: req.body.unit.trim(),
      minimum_stock: Number(req.body.minimum_stock),
      description: req.body.description?.trim() || null,
      image: req.file
        ? `/uploads/materials/${req.file.filename}`
        : existingMaterial.image,
    };

    const material = await materialModel.update(id, data);

    if (req.file && existingMaterial.image) {
      await removeImage(existingMaterial.image);
    }

    return res.status(200).json({
      success: true,
      message: "Bahan baku berhasil diperbarui.",
      data: material,
    });
  } catch (error) {
    await removeNewUpload(req);
    console.error("Update material error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat memperbarui bahan baku.",
    });
  }
};

const deleteMaterial = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID bahan baku tidak valid.",
      });
    }

    const material = await materialModel.findById(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Bahan baku tidak ditemukan.",
      });
    }

    if (!material.is_active) {
      return res.status(400).json({
        success: false,
        message: "Bahan baku sudah dinonaktifkan.",
      });
    }

    await materialModel.setActive(id, false);

    return res.status(200).json({
      success: true,
      message: "Bahan baku berhasil dinonaktifkan.",
    });
  } catch (error) {
    console.error("Delete material error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat menonaktifkan bahan baku.",
    });
  }
};

const deleteMaterialPermanently = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID bahan baku tidak valid.",
      });
    }

    const material = await materialModel.findById(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Bahan baku tidak ditemukan.",
      });
    }

    if (material.is_active) {
      return res.status(400).json({
        success: false,
        message: "Nonaktifkan bahan baku sebelum menghapus permanen.",
      });
    }

    const usageCount = await materialModel.countUsage(id);

    if (usageCount > 0) {
      return res.status(409).json({
        success: false,
        message:
          "Bahan baku tidak dapat dihapus permanen karena sudah digunakan dalam transaksi atau stok opname.",
      });
    }

    await materialModel.deletePermanently(id);

    if (material.image) {
      await removeImage(material.image);
    }

    return res.status(200).json({
      success: true,
      message: "Bahan baku dan gambar berhasil dihapus permanen.",
    });
  } catch (error) {
    console.error("Permanent delete material error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat menghapus permanen bahan baku.",
    });
  }
};

const restoreMaterial = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID bahan baku tidak valid.",
      });
    }

    const material = await materialModel.findById(id);

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Bahan baku tidak ditemukan.",
      });
    }

    if (material.is_active) {
      return res.status(400).json({
        success: false,
        message: "Bahan baku sudah aktif.",
      });
    }

    await materialModel.setActive(id, true);

    return res.status(200).json({
      success: true,
      message: "Bahan baku berhasil diaktifkan kembali.",
    });
  } catch (error) {
    console.error("Restore material error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat mengaktifkan bahan baku.",
    });
  }
};

export default {
  getAllMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  deleteMaterialPermanently,
  restoreMaterial,
};
