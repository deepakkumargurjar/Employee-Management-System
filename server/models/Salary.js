
import mongoose from "mongoose";

const salarySchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    basicSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    allowances: {
      type: Number,
      default: 0,
      min: 0,
    },
    deductions: {
      type: Number,
      default: 0,
      min: 0,
    },
    netSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    payDate: {
      type: Date,
      required: true,
    },
    pdfFileName: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Salary =
  mongoose.models.Salary ||
  mongoose.model("Salary", salarySchema);

export default Salary;
