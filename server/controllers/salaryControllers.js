
import Salary from "../models/Salary.js";
import Employee from "../models/Employee.js";
import salarySlipGenerator from "../utils/salarySlipGenerator.js";

import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { createWriteStream } from "fs";

const uploadDirectory = path.join(
  process.cwd(),
  "public",
  "salary-slips"
);

// REUSABLE PDF GENERATION FUNCTION
const generateSalaryPDF = async (salary, employee, pdfPath) => {
  const pdfDoc = salarySlipGenerator({
    ...salary.toObject(),
    employeeId: employee,
  });

  const writeStream = createWriteStream(pdfPath);

  await new Promise((resolve, reject) => {
    writeStream.on("finish", resolve);
    writeStream.on("error", reject);
    pdfDoc.on("error", reject);

    pdfDoc.pipe(writeStream);
    pdfDoc.end();
  });
};

// ADD SALARY + AUTOMATIC PDF GENERATION
export const AddSalary = async (req, res) => {
  try {
    const {
      employeeId,
      basicSalary,
      allowances = 0,
      deductions = 0,
      payDate,
    } = req.body;

    if (!employeeId || basicSalary === undefined || !payDate) {
      return res.status(400).json({
        success: false,
        message: "Employee, basic salary and pay date are required",
      });
    }

    const employee = await Employee.findById(employeeId)
      .populate("userId", "name email")
      .populate("department", "dep_name");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const basic = Number(basicSalary);
    const allowance = Number(allowances);
    const deduction = Number(deductions);

    if (
      !Number.isFinite(basic) ||
      !Number.isFinite(allowance) ||
      !Number.isFinite(deduction) ||
      basic < 0 ||
      allowance < 0 ||
      deduction < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid salary amounts",
      });
    }

    if (deduction > basic + allowance) {
      return res.status(400).json({
        success: false,
        message: "Deductions cannot exceed total earnings",
      });
    }

    if (Number.isNaN(new Date(payDate).getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid payment date",
      });
    }

    const netSalary = basic + allowance - deduction;

    const salary = await Salary.create({
      employeeId,
      basicSalary: basic,
      allowances: allowance,
      deductions: deduction,
      netSalary,
      payDate,
    });

    const pdfFileName = `salary-${salary._id}.pdf`;
    const pdfPath = path.join(uploadDirectory, pdfFileName);

    try {
      await fs.promises.mkdir(uploadDirectory, {
        recursive: true,
      });

      await generateSalaryPDF(salary, employee, pdfPath);

      salary.pdfFileName = pdfFileName;
      await salary.save();

    } catch (pdfError) {
      console.error("Salary PDF Generation Error:", pdfError);

      await Salary.findByIdAndDelete(salary._id);
      await fs.promises.unlink(pdfPath).catch(() => {});

      return res.status(500).json({
        success: false,
        message: "Salary PDF could not be generated. Salary was not saved.",
      });
    }

    const populatedSalary = await Salary.findById(salary._id)
      .populate({
        path: "employeeId",
        populate: [
          {
            path: "userId",
            select: "name email profileImage",
          },
          {
            path: "department",
            select: "dep_name",
          },
        ],
      });

    return res.status(201).json({
      success: true,
      salary: populatedSalary,
      message: "Salary added and PDF generated successfully",
    });

  } catch (error) {
    console.error("Add Salary Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add salary",
    });
  }
};


// GET EMPLOYEE SALARY RECORDS
export const getSalary = async (req, res) => {
  try {
    let employee = await Employee.findById(req.params.id);

    if (!employee) {
      employee = await Employee.findOne({
        userId: req.params.id,
      });
    }

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    if (
      req.user.role !== "admin" &&
      String(employee.userId) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these salary records",
      });
    }

    const salary = await Salary.find({
      employeeId: employee._id,
    })
      .populate({
        path: "employeeId",
        populate: [
          {
            path: "userId",
            select: "name email profileImage",
          },
          {
            path: "department",
            select: "dep_name",
          },
        ],
      })
      .sort({ payDate: -1 });

    return res.status(200).json({
      success: true,
      salary,
    });

  } catch (error) {
    console.error("Get Salary Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch salary records",
    });
  }
};


// DOWNLOAD FRESH SALARY SLIP PDF
export const downloadSalarySlip = async (req, res) => {
  try {
    const { salaryId } = req.params;

    if (!mongoose.isValidObjectId(salaryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid salary ID",
      });
    }

    const salary = await Salary.findById(salaryId).populate({
      path: "employeeId",
      populate: [
        {
          path: "userId",
          select: "_id name email",
        },
        {
          path: "department",
          select: "dep_name",
        },
      ],
    });

    if (!salary) {
      return res.status(404).json({
        success: false,
        message: "Salary record not found",
      });
    }

    const employee = salary.employeeId;
    const employeeUserId = employee?.userId?._id;

    if (
      req.user.role !== "admin" &&
      String(employeeUserId) !== String(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to download this salary slip",
      });
    }

    await fs.promises.mkdir(uploadDirectory, {
      recursive: true,
    });

    const pdfFileName = `salary-${salary._id}.pdf`;
    const pdfPath = path.join(uploadDirectory, pdfFileName);

    // ALWAYS GENERATE A FRESH PDF
    await generateSalaryPDF(salary, employee, pdfPath);

    salary.pdfFileName = pdfFileName;
    await salary.save();

    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.setHeader("Pragma", "no-cache");

    return res.download(
      pdfPath,
      `HB_Salary_Slip_${salary._id}.pdf`
    );

  } catch (error) {
    console.error("Download Salary Slip Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to generate or download salary slip",
      });
    }
  }
};
