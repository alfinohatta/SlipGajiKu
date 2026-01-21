# **App Name**: SlipGajiKu

## Core Features:

- UI Mockup Conversion: Faithfully convert the provided UI mockup into a responsive web application with consistent performance across desktop and mobile browsers.
- NIK-Based Data Retrieval: Upon entering a valid NIK (Nomor Induk Karyawan), automatically populate the employee's Nama (Name), Jabatan (Job Position), and Gaji Pokok (Basic Salary) fields. The employee data will be sourced from in-memory Javascript data. Captcha automatically refreshes if submitted with invalid data or mismatched data.
- Overtime Calculation: Calculate overtime pay based on selected overtime hours (selected via dropdown), using configurable overtime rules (e.g., fixed amount for up to 3 hours, higher amount for more than 3 hours, capped limit). The system must also analyze maximum overtime hours allowed per month and prevent input beyond the monthly limit.
- Payroll Calculation: Calculate Total Income (Basic Salary + Overtime), Total Deductions (Employee Loan), and Net Salary (Total Income - Total Deductions). Results will be displayed dynamically after form submission with clear error feedback and captcha refresh on submission.
- Payroll Slip Export and Delivery: Allow users to export the payroll slip to PDF and send it via Email or WhatsApp.
- Code Generation Tool: Generates code from the employee's input to summarize payroll data based on the information that user entered and create insights using a reasoning tool.

## Style Guidelines:

- Primary color: Warm orange (#FF9500) to evoke a sense of reliability and focus on financials.
- Background color: Light pale orange (#FFF3E0) to provide a soft, non-intrusive backdrop.
- Accent color: Analogous bright yellow (#FFD60A) for highlighting important interactive elements.
- Headline font: 'Poppins', sans-serif. To create a contemporary and clean aesthetic.
- Body font: 'PT Sans', sans-serif. Using this font along with 'Poppins' will enhance readability and information clarity
- Use simple, professional icons for navigation and actions. Consider Indonesian design themes.
- Design a clear and intuitive form layout, in the Bahasa Indonesian language, following the mockup for a consistent user experience. Implement responsive design principles to maintain usability across devices.