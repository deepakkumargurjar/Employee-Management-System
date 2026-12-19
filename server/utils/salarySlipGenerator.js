
import PDFDocument from "pdfkit";

const formatCurrency = (amount) => {
  return `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;
};

const numberToWords = (number) => {
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six",
    "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
    "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];

  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty",
    "Sixty", "Seventy", "Eighty", "Ninety",
  ];

  const convert = (n) => {
    if (n < 20) return ones[n];

    if (n < 100) {
      return tens[Math.floor(n / 10)] +
        (n % 10 ? " " + ones[n % 10] : "");
    }

    if (n < 1000) {
      return ones[Math.floor(n / 100)] + " Hundred" +
        (n % 100 ? " " + convert(n % 100) : "");
    }

    return "";
  };

  if (!Number.isFinite(number) || number < 0) return "";
  if (number === 0) return "Zero Rupees Only";

  let n = Math.floor(number);
  const parts = [];

  const crore = Math.floor(n / 10000000);
  if (crore) {
    parts.push(convert(crore) + " Crore");
    n %= 10000000;
  }

  const lakh = Math.floor(n / 100000);
  if (lakh) {
    parts.push(convert(lakh) + " Lakh");
    n %= 100000;
  }

  const thousand = Math.floor(n / 1000);
  if (thousand) {
    parts.push(convert(thousand) + " Thousand");
    n %= 1000;
  }

  if (n) parts.push(convert(n));

  return parts.join(" ") + " Rupees Only";
};

const salarySlipGenerator = (salary) => {
  console.log("🔥 NEW SALARY PDF GENERATOR RUNNING");

  const doc = new PDFDocument({
    size: "A4",
    margins: {
      top: 20,
      bottom: 5,
      left: 45,
      right: 45,
    },
    autoFirstPage: true,
  });

  const employee = salary.employeeId;
  const user = employee?.userId;
  const department = employee?.department;

  const employeeName = user?.name || "Employee";
  const employeeCode = employee?.employeeId || "N/A";
  const designation = employee?.designation || "N/A";
  const departmentName = department?.dep_name || "N/A";

  const payDate = salary.payDate
    ? new Date(salary.payDate).toLocaleDateString("en-IN")
    : "N/A";

  const month = salary.payDate
    ? new Date(salary.payDate).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    : "N/A";

  const left = 45;
  const right = 550;

  const line = (y) => {
    doc
      .moveTo(left, y)
      .lineTo(right, y)
      .strokeColor("#D1D5DB")
      .lineWidth(0.7)
      .stroke();
  };

  // COMPANY HEADER
  doc.roundedRect(45, 35, 62, 62, 9).fill("#0F766E");

  doc.fillColor("#FFFFFF")
    .font("Helvetica-Bold")
    .fontSize(23)
    .text("HB", 45, 54, {
      width: 62,
      align: "center",
      lineBreak: false,
    });

  doc.fillColor("#111827")
    .font("Helvetica-Bold")
    .fontSize(19)
    .text("HB.PVT.LTD.", 120, 39, {
      lineBreak: false,
    });

  doc.fillColor("#6B7280")
    .font("Helvetica")
    .fontSize(8)
    .text("EMPLOYEE PAYROLL DEPARTMENT", 120, 65, {
      lineBreak: false,
    })
    .text("CEO Contact: 9351636149", 120, 80, {
      lineBreak: false,
    });

  line(112);

  // TITLE
  doc.fillColor("#0F766E")
    .font("Helvetica-Bold")
    .fontSize(18)
    .text("SALARY SLIP", 45, 125, {
      width: 505,
      align: "center",
      lineBreak: false,
    });

  doc.fillColor("#6B7280")
    .font("Helvetica")
    .fontSize(8)
    .text("CONFIDENTIAL EMPLOYEE PAYROLL DOCUMENT", 45, 148, {
      width: 505,
      align: "center",
      lineBreak: false,
    });

  // EMPLOYEE DETAILS
  doc.fillColor("#111827")
    .font("Helvetica-Bold")
    .fontSize(11)
    .text("EMPLOYEE DETAILS", 45, 180, {
      lineBreak: false,
    });

  line(197);

  const details = [
    ["Employee Name", employeeName],
    ["Employee ID", employeeCode],
    ["Designation", designation],
    ["Department", departmentName],
    ["Email", user?.email || "N/A"],
    ["Salary Month", month],
    ["Payment Date", payDate],
    ["Salary Slip ID", String(salary._id)],
  ];

  details.forEach(([label, value], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);

    const x = column === 0 ? 45 : 310;
    const y = 210 + row * 43;

    doc.fillColor("#6B7280")
      .font("Helvetica")
      .fontSize(8)
      .text(label, x, y, {
        lineBreak: false,
      });

    doc.fillColor("#111827")
      .font("Helvetica-Bold")
      .fontSize(9)
      .text(String(value), x, y + 13, {
        width: 225,
        height: 18,
        ellipsis: true,
        lineBreak: false,
      });
  });

  // SALARY BREAKDOWN
  const tableY = 395;

  doc.fillColor("#111827")
    .font("Helvetica-Bold")
    .fontSize(11)
    .text("SALARY BREAKDOWN", 45, tableY, {
      lineBreak: false,
    });

  const headerY = 417;

  doc.rect(45, headerY, 505, 27).fill("#0F766E");

  doc.fillColor("#FFFFFF")
    .font("Helvetica-Bold")
    .fontSize(9)
    .text("DESCRIPTION", 58, headerY + 9, {
      lineBreak: false,
    })
    .text("AMOUNT", 420, headerY + 9, {
      width: 115,
      align: "right",
      lineBreak: false,
    });

  const basic = Number(salary.basicSalary || 0);
  const allowance = Number(salary.allowances || 0);
  const deduction = Number(salary.deductions || 0);
  const net = Number(salary.netSalary || 0);

  const rows = [
    ["Basic Salary", basic],
    ["Allowances", allowance],
    ["Total Earnings", basic + allowance],
    ["Deductions", deduction],
  ];

  let rowY = 457;

  rows.forEach(([label, amount]) => {
    doc.fillColor("#374151")
      .font("Helvetica")
      .fontSize(9)
      .text(label, 58, rowY, {
        lineBreak: false,
      })
      .text(formatCurrency(amount), 420, rowY, {
        width: 115,
        align: "right",
        lineBreak: false,
      });

    line(rowY + 20);
    rowY += 29;
  });

  // NET SALARY
  doc.roundedRect(45, 583, 505, 51, 7).fill("#CCFBF1");

  doc.fillColor("#0F766E")
    .font("Helvetica-Bold")
    .fontSize(10)
    .text("NET SALARY", 60, 602, {
      lineBreak: false,
    });

  doc.fontSize(17)
    .text(formatCurrency(net), 330, 598, {
      width: 200,
      align: "right",
      lineBreak: false,
    });

  // AMOUNT IN WORDS
  doc.fillColor("#374151")
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("Amount in Words:", 45, 651, {
      lineBreak: false,
    });

  doc.fillColor("#4B5563")
    .font("Helvetica")
    .fontSize(9)
    .text(numberToWords(net), 45, 665, {
      width: 480,
      height: 25,
      ellipsis: true,
      lineBreak: false,
    });

  // AUTHORIZED SIGNATURE
  doc.fillColor("#6B7280")
    .font("Helvetica-Bold")
    .fontSize(8)
    .text("AUTHORIZED SIGNATURE", 350, 700, {
      width: 200,
      align: "center",
      lineBreak: false,
    });

  // Handwritten-style signature
  doc.fillColor("#0F766E")
    .font("Times-Italic")
    .fontSize(25)
    .text("Deepak", 350, 716, {
      width: 200,
      align: "center",
      lineBreak: false,
    });

  // Signature underline
  doc.moveTo(400, 746)
    .lineTo(500, 746)
    .strokeColor("#0F766E")
    .lineWidth(1)
    .stroke();

  // CEO NAME
  doc.fillColor("#111827")
    .font("Helvetica-Bold")
    .fontSize(9)
    .text("Deepak Kumar Gurjar", 350, 752, {
      width: 200,
      align: "center",
      lineBreak: false,
    });

  doc.fillColor("#6B7280")
    .font("Helvetica")
    .fontSize(8)
    .text("Chief Executive Officer (CEO)", 350, 767, {
      width: 200,
      align: "center",
      lineBreak: false,
    });

  // FOOTER
  line(790);

  doc.fillColor("#6B7280")
    .font("Helvetica")
    .fontSize(8)
    .text("This is a computer-generated salary slip.", 45, 802, {
      width: 505,
      align: "center",
      lineBreak: false,
    });

  doc.text("HB.PVT.LTD.", 45, 814, {
    width: 505,
    align: "center",
    lineBreak: false,
  });

  return doc;
};

export default salarySlipGenerator;
