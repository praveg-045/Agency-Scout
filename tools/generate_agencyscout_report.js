const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'report_build');
const docxRoot = path.join(outDir, 'docx');
const reportMd = path.join(root, 'AGENCYSCOUT_Final_Report.md');

function clean(p) {
  if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true });
}

function ensure(p) {
  fs.mkdirSync(p, { recursive: true });
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const sections = [];

function add(type, text, opts = {}) {
  sections.push({ type, text, ...opts });
}

function pageBreak() {
  sections.push({ type: 'pageBreak' });
}

function para(text) {
  add('para', text);
}

function bullet(items) {
  for (const item of items) add('bullet', item);
}

function heading(level, text, opts = {}) {
  add('heading', text, { level, ...opts });
}

function frontTitle(title, subtitle) {
  pageBreak();
  add('center', title, { bold: true, size: 32 });
  add('center', subtitle, { size: 24 });
}

function paragraphThenPoints(title, paragraph, points) {
  heading(2, title);
  para(paragraph);
  bullet(points);
}

function chapter(num, title) {
  pageBreak();
  add('center', `Chapter ${num}`, { bold: true, size: 28 });
  add('center', title, { bold: true, size: 28 });
}

function buildContent() {
  frontTitle('AGENCYSCOUT', 'A Minor Project Report');
  add('center', 'Submitted in partial fulfillment of requirement of the', { size: 22 });
  add('center', 'Degree of', { size: 22 });
  add('center', 'BACHELOR OF TECHNOLOGY', { bold: true, size: 24 });
  add('center', 'in', { size: 20 });
  add('center', 'COMPUTER SCIENCE & ENGINEERING', { bold: true, size: 24 });
  add('center', 'BY', { bold: true, size: 22 });
  add('center', '<Name of the Student(s)>', { size: 22 });
  add('center', '<University Roll No(s)>', { size: 22 });
  add('center', 'Under the Guidance of', { size: 22 });
  add('center', '<Name of the Guide(s)>', { size: 22 });
  add('center', 'Department of Computer Science & Engineering', { size: 22 });
  add('center', 'Faculty of Engineering', { size: 22 });
  add('center', 'MEDI-CAPS UNIVERSITY, INDORE-453331', { bold: true, size: 22 });
  add('center', 'APRIL 2026', { bold: true, size: 22 });

  frontTitle('AGENCYSCOUT', 'Title Page');
  para('AgencyScout is a web-based wholesale comparison and order management platform designed for shopkeepers and supplier companies. It helps shopkeepers discover products, compare profit margins, place wholesale orders, send requests for quotation, and receive notifications. It also helps companies manage product catalogues, incoming orders, RFQ replies, stock updates, and business profile information.');
  bullet([
    'Project title: AGENCYSCOUT.',
    'Project type: B.Tech CSE Minor Project.',
    'Technology stack: HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, Nodemailer.',
    'Primary users: shopkeepers and supplier companies.',
    'Institution: Medi-Caps University, Indore.',
  ]);

  frontTitle('Report Approval', 'Approval Sheet');
  para('The project work "AGENCYSCOUT" is hereby approved as a creditable study of an engineering subject carried out and presented in a manner satisfactory to warrant its acceptance as a prerequisite for the degree for which it has been submitted.');
  bullet([
    'Internal Examiner: Name, Designation, Affiliation.',
    'External Examiner: Name, Designation, Affiliation.',
    'This approval is for academic evaluation of the project report only.',
  ]);

  frontTitle('Declaration', 'Academic Honesty and Integrity');
  para('I/We hereby declare that the project entitled "AGENCYSCOUT" submitted in partial fulfillment for the award of the degree of Bachelor of Technology in Computer Science & Engineering, completed under the supervision of <Name, designation and department of the Guide(s)>, Faculty of Engineering, Medi-Caps University, Indore, is an authentic work.');
  bullet([
    'The project work has been carried out by the student(s) listed on the title page.',
    'The content of this project, in full or in parts, has not been submitted elsewhere for any degree or diploma.',
    'All external concepts, tools, and references used for study are acknowledged in the bibliography.',
    'Signature and name of the student(s) with date: ______________________________.',
  ]);

  frontTitle('Certificate', 'Supervisor Certificate');
  para('I/We, <Name of the Guide(s)>, certify that the project entitled "AGENCYSCOUT" submitted in partial fulfillment for the award of the degree of Bachelor of Technology by <Name of the student(s)> is the record carried out by him/her/them under my/our guidance and that the work has not formed the basis of award of any other degree elsewhere.');
  bullet([
    'Internal Guide: <Name of Internal Guide>, Department of Computer Science & Engineering, Medi-Caps University, Indore.',
    'External Guide, if any: <Name of External Guide>, <Organization>.',
    'Head of Department: Dr. Ratnesh Litoriya, Computer Science & Engineering, Medi-Caps University, Indore.',
  ]);

  frontTitle('Acknowledgements', 'Acknowledgement');
  para('I would like to express my sincere gratitude to the Honorable Chancellor, Shri R. C. Mittal, for providing the facilities required to complete this project. I also express my respectful thanks to Prof. (Dr.) D. K. Patnaik, Vice Chancellor, Medi-Caps University, and Prof. (Dr.) Pramod S. Nair, Dean, Faculty of Engineering, for their academic support and encouragement. I am thankful to Dr. Ratnesh Litoriya, Head of the Department of Computer Science & Engineering, for his guidance and motivation throughout the project work.');
  bullet([
    'I thank my project guide for continuous supervision, review, and technical suggestions.',
    'I thank the Department of Computer Science & Engineering for providing a learning environment for project development.',
    'I thank my classmates, friends, and family members for their support during design, coding, testing, and report preparation.',
    '<Name of the Student(s)>, B.Tech CSE, Faculty of Engineering, Medi-Caps University, Indore.',
  ]);

  frontTitle('Abstract', 'Project Summary');
  para('AgencyScout is a full-stack web application developed to simplify wholesale product discovery and order management for small and medium shopkeepers. In traditional local wholesale purchasing, shopkeepers often compare supplier prices manually through calls, visits, or informal messages. This process consumes time, makes profit calculation difficult, and gives limited visibility into alternative suppliers. AgencyScout addresses this problem by providing a centralized platform where shopkeepers can search products, compare box-level and piece-level pricing, identify high-profit deals, save products, place orders, and send RFQs to companies. The system supports supplier companies through product catalogue management, incoming order dashboards, quotation replies, stock tracking, and notification alerts.');
  para('The project is implemented using HTML, CSS, and JavaScript for the frontend, while the backend is built with Node.js, Express.js, MongoDB, and Mongoose. Authentication is role based, with separate shopkeeper and company flows. Email OTP verification is used during registration, JWT tokens protect secured API routes, and bcrypt is used for password hashing. The system includes modules for products, orders, profiles, notifications, wishlists, and RFQs. Product records include cost price, MRP, pieces per box, stock, rating, price tiers, and profit-related virtual values. Orders preserve product snapshots so that past orders remain accurate even after product details change.');
  bullet([
    'Keywords: AgencyScout, wholesale marketplace, shopkeeper, supplier company, RFQ, MongoDB, Express.js, Node.js, JavaScript, JWT authentication.',
    'Main contribution: a role-based B2B ordering platform with profit comparison and RFQ support.',
    'Expected benefit: reduced manual comparison effort and improved purchase decision quality for shopkeepers.',
    'Report layout: the report follows the prescribed chapters for introduction, requirements, design, implementation, testing, results, conclusion, and future scope.',
  ]);

  frontTitle('Table of Contents', 'Chapter Scheme');
  bullet([
    'Report Approval, Declaration, Certificate, Acknowledgement, Abstract.',
    'Chapter 1: Introduction, literature review, objectives, significance, research design, data sources, and chapter scheme.',
    'Chapter 2: Requirements specification including users, functional needs, dependencies, performance, hardware, constraints, and assumptions.',
    'Chapter 3: Design including algorithms, function-oriented design, system design, DFD, activity flow, class view, ER view, sequence view, and database design.',
    'Chapter 4: Implementation, testing, maintenance, installation, and end-user instructions.',
    'Chapter 5: Results and discussions including UI representation, module description, snapshots, backend representation, and database collections.',
    'Chapter 6: Summary and conclusions.',
    'Chapter 7: Future scope.',
    'Appendix, bibliography, and list of publications if any.',
  ]);

  frontTitle('List of Figures', 'Suggested Figure Captions');
  bullet([
    'Figure 1.1: Existing manual wholesale purchasing process.',
    'Figure 3.1: Context-level data flow diagram of AgencyScout.',
    'Figure 3.2: Level-1 data flow diagram showing authentication, product search, order, RFQ, and notification modules.',
    'Figure 3.3: Shopkeeper activity diagram.',
    'Figure 3.4: Company activity diagram.',
    'Figure 3.5: Class diagram of major entities.',
    'Figure 3.6: Entity relationship diagram.',
    'Figure 3.7: Sequence diagram for product search and order placement.',
    'Figure 5.1: Home page of AgencyScout.',
    'Figure 5.2: Shopkeeper product comparison dashboard.',
    'Figure 5.3: Company incoming orders dashboard.',
    'Figure 5.4: Product management screen.',
    'Figure 5.5: RFQ creation and reply screens.',
    'Figure 5.6: MongoDB collections used by the system.',
  ]);

  frontTitle('List of Tables', 'Suggested Table Captions');
  bullet([
    'Table 2.1: User characteristics.',
    'Table 2.2: Functional requirements.',
    'Table 2.3: Hardware and software requirements.',
    'Table 3.1: Database collection summary.',
    'Table 4.1: Test plan for major modules.',
    'Table 5.1: Module-wise result summary.',
    'Table A.1: API endpoint summary.',
  ]);

  frontTitle('Abbreviations', 'Short Forms Used');
  bullet([
    'API: Application Programming Interface.',
    'B2B: Business to Business.',
    'CRUD: Create, Read, Update, Delete.',
    'CSS: Cascading Style Sheets.',
    'DFD: Data Flow Diagram.',
    'ER: Entity Relationship.',
    'HTML: HyperText Markup Language.',
    'HTTP: HyperText Transfer Protocol.',
    'IDE: Integrated Development Environment.',
    'JWT: JSON Web Token.',
    'MRP: Maximum Retail Price.',
    'OTP: One Time Password.',
    'REST: Representational State Transfer.',
    'RFQ: Request for Quotation.',
    'UI: User Interface.',
  ]);

  frontTitle('Notations and Symbols', 'Project Notation');
  bullet([
    'Rs.: Indian Rupee amount used for product and order pricing.',
    '_id: MongoDB ObjectId used as a unique identifier.',
    '1:N: One-to-many relationship.',
    'N:M: Many-to-many relationship represented through an intermediate collection.',
    'GET, POST, PATCH, DELETE: HTTP methods used in REST APIs.',
    'Bearer token: Authorization token sent in the HTTP Authorization header.',
  ]);

  chapter(1, 'Introduction');
  paragraphThenPoints('1.1 Introduction',
    'AgencyScout is designed as a practical web-based platform for connecting shopkeepers with verified supplier companies. The application focuses on the daily decision-making problem faced by small retailers: which supplier gives the best effective price and the highest expected margin for a product. Instead of comparing prices manually, the shopkeeper can search products, view company-wise results, compare per-box and per-piece economics, and place wholesale orders directly from the dashboard.',
    [
      'The system supports two roles: shopkeeper and company.',
      'Shopkeepers can register, verify email, search products, compare profit, save products, place orders, and create RFQs.',
      'Companies can register, verify email, manage products, reply to RFQs, and update order status.',
      'The platform stores business data in MongoDB and exposes it through Express.js REST APIs.',
      'The frontend is built with responsive HTML, CSS, and JavaScript pages.',
    ]);
  paragraphThenPoints('1.2 Literature Review',
    'Digital commerce platforms have improved retail procurement by reducing search cost and making prices more transparent. However, many general e-commerce systems are consumer focused and do not directly support the wholesale requirements of local shopkeepers, such as box quantity, pieces per box, bulk discount tiers, supplier quotations, and profit comparison. B2B procurement systems commonly include catalogue search, supplier registration, quotation workflows, and order status tracking. AgencyScout adapts these ideas for a focused mini-project implementation suitable for small retailers and local supplier companies.',
    [
      'Traditional procurement depends on manual calling, physical visits, or informal chat-based negotiation.',
      'General online marketplaces emphasize retail selling price but may not show shopkeeper purchase cost and expected margin.',
      'B2B systems improve supplier discovery by combining catalogue, quote, and order modules.',
      'JWT-based APIs and MongoDB document models are suitable for quick development of role-based web systems.',
      'OTP verification adds a simple trust layer before business accounts become active.',
    ]);
  paragraphThenPoints('1.3 Objectives',
    'The objective of AgencyScout is to create a reliable and easy-to-use platform where shopkeepers can make better wholesale buying decisions and companies can manage business requests more efficiently. The project aims to reduce comparison time, improve pricing visibility, and maintain a structured order history.',
    [
      'To develop a role-based login and registration system for shopkeepers and companies.',
      'To implement email OTP verification for newly registered users.',
      'To provide product search with category, price, company, and sorting filters.',
      'To calculate profit, profit percentage, per-piece MRP, and per-piece cost automatically.',
      'To support wholesale order placement with a minimum order quantity rule.',
      'To provide RFQ creation, company quote reply, and quote award workflows.',
      'To send notifications for new orders, order status changes, RFQs, quotes, price drops, and low stock.',
    ]);
  paragraphThenPoints('1.4 Significance',
    'The significance of the project lies in its direct usefulness for small business decision making. A shopkeeper usually needs to balance purchase cost, retail MRP, stock quantity, supplier reliability, and credit terms. AgencyScout combines these details into a single interface, which makes the purchasing process more transparent and faster.',
    [
      'It saves time by replacing manual supplier comparison with searchable product listings.',
      'It improves decision quality by showing profit margin and best-deal indicators.',
      'It assists companies by organizing incoming orders and RFQs in one dashboard.',
      'It reduces communication gaps through automated notifications.',
      'It creates a digital record of orders, quotations, profiles, and stock updates.',
    ]);
  paragraphThenPoints('1.5 Research Design',
    'The project follows an applied development approach. First, the problem of wholesale comparison was identified. Next, the system roles, modules, and database entities were defined. The frontend pages were then connected to REST endpoints, and backend modules were separated into models, controllers, routes, middleware, and utility functions.',
    [
      'Problem study: manual wholesale comparison and order follow-up.',
      'Requirement analysis: role-based users, products, orders, RFQs, notifications, and profiles.',
      'System design: frontend pages, REST API, MongoDB collections, and authentication middleware.',
      'Implementation: static frontend with JavaScript fetch calls and Express.js backend APIs.',
      'Testing: module-wise functional testing using browser workflows and API behavior checks.',
    ]);
  paragraphThenPoints('1.6 Source of Data',
    'The system uses user-entered data and seeded sample data. Shopkeepers and companies provide registration and profile information. Companies provide product information such as name, category, price, stock, rating, and bulk pricing tiers. The seed script can create test companies and more than one thousand sample products for development and demonstration.',
    [
      'Primary data: registration forms, product forms, orders, RFQs, replies, and profile updates.',
      'Generated data: order identifiers, invoice numbers, OTP values, JWT tokens, notifications, and calculated profit values.',
      'Seed data: sample companies and products used for testing search and dashboard behavior.',
      'Derived data: total order cost, selling value, profit, payment due date, and low-stock status.',
    ]);
  paragraphThenPoints('1.7 Chapter Scheme',
    'The report is organized according to the prescribed minor project format. Each chapter first explains the concept in paragraph form and then presents key points for clarity. This structure keeps the report readable while covering all required academic and technical aspects.',
    [
      'Chapter 1 introduces the project, objectives, significance, research design, and data sources.',
      'Chapter 2 explains requirements, dependencies, performance expectations, hardware needs, assumptions, and constraints.',
      'Chapter 3 presents the system design, process design, diagrams, and database design.',
      'Chapter 4 covers implementation technologies, testing, installation, and usage instructions.',
      'Chapter 5 presents results, UI modules, backend representation, and database collections.',
      'Chapter 6 summarizes the work and conclusions.',
      'Chapter 7 discusses future scope.',
    ]);

  chapter(2, 'Requirements Specification');
  paragraphThenPoints('2.1 User Characteristics',
    'AgencyScout is designed for two main user groups. The first group is shopkeepers who want to purchase goods from supplier companies for resale. The second group is companies that want to list products, receive orders, answer RFQs, and manage stock. Both users require a simple interface, clear feedback, and secure access to their own data.',
    [
      'Shopkeeper users may have basic technical knowledge and need simple forms and dashboards.',
      'Company users manage larger catalogues and need efficient product editing and order tracking.',
      'Both users must verify email before using protected features.',
      'Both users need profile management and password change functionality.',
      'System administrators are not implemented as a separate role in the current version.',
    ]);
  paragraphThenPoints('2.2 Functional Requirements',
    'Functional requirements describe what the system must do. AgencyScout includes authentication, product discovery, product management, order management, RFQ management, notification handling, wishlist support, and profile management. These functions are implemented through frontend pages and backend API routes.',
    [
      'FR1: Register shopkeeper accounts with shop name, owner name, email, password, mobile, and address details.',
      'FR2: Register company accounts with company name, owner name, email, password, mobile, and address details.',
      'FR3: Send and verify email OTP before account activation.',
      'FR4: Authenticate users using email and password after verification.',
      'FR5: Generate and store JWT tokens for protected API access.',
      'FR6: Allow shopkeepers to search products using keywords and price hints such as "chocolate 20rs".',
      'FR7: Allow category, company, minimum price, maximum price, and sorting filters.',
      'FR8: Show calculated profit, profit percentage, MRP per piece, cost per piece, and best deal marker.',
      'FR9: Allow companies to create, update, and delete their own products.',
      'FR10: Allow shopkeepers to place orders from one company at a time.',
      'FR11: Enforce a minimum wholesale order rule of 10 boxes total per order.',
      'FR12: Allow companies to accept, decline, or mark orders as delivered.',
      'FR13: Decrease product stock after order acceptance and alert companies when stock becomes low.',
      'FR14: Allow shopkeepers to create RFQs and compare company replies.',
      'FR15: Allow companies to reply to RFQs with price, ETA, credit days, and message.',
      'FR16: Allow shopkeepers to award an RFQ reply.',
      'FR17: Provide notifications and unread notification counts.',
      'FR18: Allow users to view and update profiles and change passwords.',
    ]);
  paragraphThenPoints('2.3 Dependencies',
    'The project depends on standard web technologies and Node.js packages. The frontend depends on a browser capable of running modern JavaScript and making fetch requests. The backend depends on Node.js, Express.js, MongoDB, Mongoose, and packages for authentication, validation, email, rate limiting, and password hashing.',
    [
      'Runtime dependency: Node.js for backend execution.',
      'Database dependency: MongoDB for document storage.',
      'Backend packages: express, mongoose, cors, dotenv, jsonwebtoken, bcryptjs, nodemailer, express-rate-limit, express-validator.',
      'Development dependency: nodemon for automatic server reload.',
      'Email dependency: SMTP credentials, typically Gmail App Password for OTP sending.',
      'Configuration dependency: .env file containing PORT, FRONTEND_URL, MONGO_URI, JWT_SECRET, JWT_EXPIRES, and SMTP settings.',
    ]);
  paragraphThenPoints('2.4 Performance Requirements',
    'Performance requirements focus on making product search and dashboard actions responsive for the expected mini-project workload. MongoDB indexes are defined for product name, category, description, company, selling price, and category-price combinations. The API limits list responses to avoid excessive payload size, and authentication routes are rate limited to reduce brute-force attempts.',
    [
      'Product search should respond quickly for seeded catalogues of approximately one thousand or more products.',
      'Frequently searched fields such as product name and category are indexed.',
      'Product listing has a default limit to avoid returning unnecessary records.',
      'Notification polling is performed periodically without reloading the whole page.',
      'Order creation loads all selected products in a single query to reduce repeated database calls.',
      'Authentication endpoints are rate limited to improve basic security under repeated attempts.',
    ]);
  paragraphThenPoints('2.5 Hardware Requirements',
    'AgencyScout can run on a normal student development machine and does not require special hardware. Since the backend is lightweight and the frontend is static HTML, CSS, and JavaScript, a laptop with modern browser support is sufficient for development and demonstration.',
    [
      'Processor: Intel i3 or equivalent and above.',
      'RAM: Minimum 4 GB, recommended 8 GB for development.',
      'Storage: Minimum 1 GB free space for project files, node modules, and logs.',
      'Network: Internet connection for MongoDB Atlas and SMTP email service if cloud services are used.',
      'Client device: Any desktop or laptop browser; mobile browser support is possible due to responsive styling.',
    ]);
  paragraphThenPoints('2.6 Software Requirements',
    'The software environment includes a code editor, Node.js runtime, MongoDB database, and a browser. Visual Studio Code or a similar IDE can be used for editing. MongoDB can be local or cloud based. The frontend can be served through a simple static server or opened during development if CORS settings allow it.',
    [
      'Operating system: Windows, Linux, or macOS.',
      'IDE: Visual Studio Code or any source code editor.',
      'Backend runtime: Node.js.',
      'Database: MongoDB with Mongoose ODM.',
      'Browser: Chrome, Edge, Firefox, or any modern browser.',
      'API testing tool: Browser developer tools, Postman, or Thunder Client.',
    ]);
  paragraphThenPoints('2.7 Constraints and Assumptions',
    'The current version of AgencyScout is a mini-project implementation, so some real-world enterprise features are intentionally limited. The project assumes that companies enter correct product data and that shopkeepers use the platform for wholesale order discovery. Payment gateway integration and delivery tracking are not implemented in the current version.',
    [
      'The system assumes valid SMTP configuration for OTP email sending.',
      'In development, failed SMTP delivery can still be tested through server console OTP logging.',
      'The system assumes that companies update stock accurately.',
      'Only shopkeepers can place orders and create RFQs.',
      'Only companies can create products and update incoming order status.',
      'One order is associated with one company to keep wholesale processing simple.',
      'Payment handling is represented through credit days and payment due date, not online payment integration.',
      'Admin-level moderation is not included in the current version.',
    ]);

  chapter(3, 'Design');
  paragraphThenPoints('3.1 Algorithm',
    'The core algorithmic work of AgencyScout is found in product search, price parsing, profit calculation, order total calculation, tier price selection, order status update, and RFQ reply comparison. These algorithms are intentionally simple and explainable so that the system remains maintainable for a student project while still solving practical wholesale workflows.',
    [
      'Product search algorithm parses text query into keywords and optional per-piece price.',
      'Keyword filter splits search terms and matches them against product name, category, and description.',
      'Per-piece price filter is applied after fetching products because per-piece MRP is a virtual value.',
      'Profit is calculated as sellingPrice minus costPrice per box.',
      'Profit percentage is calculated as profit divided by costPrice multiplied by 100.',
      'Best deal is selected as the product with maximum profit in the current result set.',
      'Bulk tier algorithm chooses the highest minimum quantity tier less than or equal to ordered quantity.',
      'Low stock algorithm checks stock after accepted orders and creates notification when threshold is reached.',
    ]);
  paragraphThenPoints('3.2 Function-Oriented Design',
    'The backend follows a function-oriented structure with separate controller functions for each API action. Routes map HTTP endpoints to controller methods, and middleware verifies JWT tokens and role permissions. This design makes the system easier to understand because each business action has a clearly named function.',
    [
      'authController handles registration, OTP generation, OTP verification, OTP resend, and login.',
      'productController handles product listing, category listing, best deals, company list, and company-only CRUD operations.',
      'orderController handles order creation, shopkeeper order history, incoming company orders, and order status updates.',
      'rfqController handles RFQ creation, RFQ listing, incoming RFQ listing, company replies, and award selection.',
      'profileController handles current user details, profile updates, and password changes.',
      'notificationController handles notification listing and read-status updates.',
      'wishlistController handles saved product listing and toggle behavior.',
    ]);
  paragraphThenPoints('3.3 System Design',
    'The system uses a client-server architecture. The frontend pages run in the browser and communicate with the backend through REST API calls. The backend validates requests, applies role rules, performs database operations through Mongoose models, and sends JSON responses. MongoDB stores persistent records for users, companies, products, orders, RFQs, replies, wishlists, and notifications.',
    [
      'Presentation layer: HTML pages, CSS styling, and JavaScript fetch calls.',
      'Application layer: Node.js and Express.js server with controllers and middleware.',
      'Data layer: MongoDB collections accessed through Mongoose schemas.',
      'Security layer: bcrypt password hashing, JWT authentication, role middleware, and OTP verification.',
      'Communication format: JSON over HTTP.',
      'Configuration layer: environment variables stored in .env file.',
    ]);
  paragraphThenPoints('3.3.1 Data Flow Diagram Level 0',
    'At Level 0, AgencyScout can be viewed as a single system interacting with shopkeepers, companies, email service, and database. Shopkeepers send registration, login, search, order, wishlist, RFQ, and profile requests. Companies send registration, login, product, order-status, RFQ-reply, and profile requests. The system stores and retrieves all records from MongoDB and uses SMTP email for OTP messages.',
    [
      'External entity 1: Shopkeeper.',
      'External entity 2: Company.',
      'External entity 3: Email service for OTP.',
      'Data store: MongoDB database.',
      'Main process: AgencyScout web application and API.',
      'Outputs: product lists, order responses, RFQ replies, notifications, profile details, and authentication tokens.',
    ]);
  paragraphThenPoints('3.3.2 Data Flow Diagram Level 1',
    'At Level 1, the system is divided into authentication, product, order, RFQ, notification, wishlist, and profile processes. Each process reads and writes specific collections. Authentication writes user records and OTP fields. Product search reads products and companies. Order placement writes orders and notifications. RFQ workflows write RFQs, replies, and notifications.',
    [
      'Process 1: Authentication and verification.',
      'Process 2: Product discovery and product management.',
      'Process 3: Order creation and order status management.',
      'Process 4: RFQ creation, reply, and award process.',
      'Process 5: Notification generation and read-status update.',
      'Process 6: Wishlist save and remove.',
      'Process 7: Profile display and update.',
    ]);
  paragraphThenPoints('3.3.3 Activity Diagram',
    'The shopkeeper activity begins with registration or login, followed by OTP verification if the account is new. After authentication, the shopkeeper searches products, applies filters, compares deals, adds products to the cart, checks the minimum order rule, places an order, and tracks order status. The shopkeeper may also create an RFQ and award a suitable quote.',
    [
      'Start: open AgencyScout home page.',
      'Choose role: shopkeeper.',
      'Register or login.',
      'Verify OTP if registration is pending.',
      'Search products and compare profit.',
      'Save product or add product to cart.',
      'Place order if minimum 10 boxes rule is satisfied.',
      'Receive notifications on order status.',
      'Create RFQ if negotiation or special quote is required.',
      'Award RFQ reply after comparing company quotes.',
    ]);
  paragraphThenPoints('3.3.4 Flow Chart',
    'The main process flow of AgencyScout starts with user role selection. The selected role determines the accessible pages and APIs. If the user is unauthenticated, login or registration is required. After successful authentication, the system directs shopkeepers to product and order features, while companies are directed to product management and incoming business requests.',
    [
      'Start application.',
      'Select shopkeeper or company role.',
      'Check authentication token.',
      'If token is missing or role is incorrect, redirect to the correct login page.',
      'If token is valid, load the corresponding dashboard.',
      'Perform role-specific actions.',
      'Save changes in MongoDB through API endpoints.',
      'Return response and show toast or updated dashboard data.',
      'End or continue with another action.',
    ]);
  paragraphThenPoints('3.3.5 Class Diagram',
    'The class view of the project is represented by Mongoose models. Shopkeeper and Company are user entities. Product belongs to a Company. Order belongs to one Shopkeeper and one Company and contains embedded order items. RFQ belongs to one Shopkeeper and one Company, and RFQReply belongs to one RFQ and one Company. Notification stores messages for either role, and Wishlist connects a Shopkeeper to a Product.',
    [
      'Shopkeeper: shopName, ownerName, email, password, mobile, address, city, pincode, gstin, isVerified, otp, otpExpires.',
      'Company: companyName, ownerName, email, password, mobile, address, logo, color, rating, tag, gstin, creditDays, serviceablePincodes, etaDaysByZone.',
      'Product: company, name, category, costPrice, sellingPrice, piecesPerBox, stock, lowStockThreshold, priceTiers, rating, description, active.',
      'Order: orderId, invoiceNumber, shopkeeper, company, items, totalCost, totalSelling, totalProfit, status, creditDays, paymentDueDate.',
      'RFQ: shopkeeper, company, product, productCategory, productName, quantity, deadline, message, status, awardedReply.',
      'RFQReply: rfq, company, pricePerBox, etaDays, creditDays, message.',
      'Notification: recipient, recipientType, type, title, message, relatedOrder, isRead.',
      'Wishlist: shopkeeper, product, lastSeenPrice.',
    ]);
  paragraphThenPoints('3.3.6 ER Diagram',
    'The entity relationship design shows how MongoDB collections relate to each other. Although MongoDB is document based, Mongoose ObjectId references are used to connect related documents. This creates a relational understanding of the data while preserving the flexibility of document storage.',
    [
      'Company 1:N Product, because one company can list many products.',
      'Shopkeeper 1:N Order, because one shopkeeper can place many orders.',
      'Company 1:N Order, because one company can receive many orders.',
      'Order 1:N OrderItem, because one order contains multiple item snapshots.',
      'Shopkeeper 1:N RFQ, because one shopkeeper can create many RFQs.',
      'Company 1:N RFQ, because a company can receive many RFQs.',
      'RFQ 1:N RFQReply, although the current design ensures one reply per company per RFQ.',
      'Shopkeeper N:M Product through Wishlist.',
      'User 1:N Notification through recipient and recipientType.',
    ]);
  paragraphThenPoints('3.3.7 Sequence Diagram',
    'The product search and order placement sequence begins when the shopkeeper enters a search term in the dashboard. The browser sends a GET request to the product API. The backend parses the query, fetches matching products, calculates virtual values, and returns sorted results. The shopkeeper adds items to cart and submits an order. The backend validates products, calculates totals, creates the order, and generates a notification for the company.',
    [
      'Shopkeeper enters search text in dashboard.',
      'Frontend calls GET /api/products with query parameters.',
      'Product controller parses keywords and price.',
      'MongoDB returns matching Product documents with Company details.',
      'Controller calculates profit and best deal marker.',
      'Frontend renders grouped or flat product list.',
      'Shopkeeper selects quantity and places order.',
      'Frontend calls POST /api/orders with JWT token.',
      'Order controller validates role, products, company, and minimum boxes.',
      'Order is stored and company notification is created.',
      'Company dashboard later retrieves incoming orders.',
    ]);
  paragraphThenPoints('3.4 Database Design',
    'The database is designed using MongoDB collections and Mongoose schemas. Each schema defines required fields, default values, validation rules, indexes, relationships, timestamps, and selected hidden fields. Sensitive fields such as password and OTP are not selected by default. Product virtuals provide calculated values without storing redundant data.',
    [
      'MongoDB stores data in JSON-like documents.',
      'Mongoose schemas enforce structure and validation.',
      'Timestamps automatically record createdAt and updatedAt.',
      'Indexes improve product search and lookup performance.',
      'References connect documents across collections.',
      'Virtuals calculate product economics such as profit and per-piece values.',
    ]);
  paragraphThenPoints('3.4.1 Logical Database Design',
    'Logical database design describes the meaning of each collection and the relationships between collections. In AgencyScout, user identities are separated into Shopkeeper and Company collections because both roles have different fields and permissions. Products, orders, RFQs, replies, wishlists, and notifications support the main business workflows.',
    [
      'Shopkeepers represent retail buyers.',
      'Companies represent wholesale suppliers.',
      'Products represent sellable wholesale items listed by companies.',
      'Orders represent confirmed purchase requests from shopkeepers.',
      'RFQs represent negotiation requests for special quantities or prices.',
      'RFQReplies represent supplier responses to RFQs.',
      'Wishlists represent saved product interests for shopkeepers.',
      'Notifications represent time-sensitive user messages.',
    ]);
  paragraphThenPoints('3.4.2 Physical Database Design',
    'Physical design refers to the actual fields and storage-level considerations. The project uses ObjectId references, numeric fields for prices and quantities, string fields for names and messages, enum fields for statuses, arrays for price tiers and serviceable pincodes, and maps for estimated delivery by zone. Passwords are stored in hashed form through bcrypt.',
    [
      'Product text index: name, category, and description.',
      'Product numeric indexes: sellingPrice and category with sellingPrice.',
      'Shopkeeper and Company email fields are unique and indexed.',
      'RFQReply has a compound unique index on rfq and company.',
      'Wishlist has a compound unique index on shopkeeper and product.',
      'Order status uses enum values: pending, accepted, declined, delivered.',
      'RFQ status uses enum values: open, awarded, closed.',
      'Notification recipient and read status are indexed for quick retrieval.',
    ]);

  chapter(4, 'Implementation, Testing, and Maintenance');
  paragraphThenPoints('4.1 Languages, IDEs, Tools, and Technologies',
    'AgencyScout is implemented using a lightweight full-stack JavaScript architecture. The frontend uses HTML for structure, CSS for layout and styling, and browser JavaScript for interactivity and API calls. The backend uses Node.js and Express.js to create REST routes. MongoDB is used for persistent storage with Mongoose as an object data modeling layer.',
    [
      'HTML: used to create pages such as home, login, dashboard, RFQ, orders, profiles, and product management.',
      'CSS: used to create responsive layouts, dashboard cards, forms, modals, tables, buttons, and notification panels.',
      'JavaScript: used for fetch API calls, localStorage sessions, validation, rendering, cart logic, and toast messages.',
      'Node.js: used as the backend runtime.',
      'Express.js: used for API routes and middleware.',
      'MongoDB: used as the NoSQL database.',
      'Mongoose: used for schemas, models, validation, virtual fields, and indexes.',
      'JWT: used for stateless authentication.',
      'bcryptjs: used for password hashing and password comparison.',
      'Nodemailer: used for sending OTP emails.',
      'dotenv: used for environment variables.',
      'nodemon: used during development to restart the backend automatically.',
    ]);
  paragraphThenPoints('4.2 Frontend Implementation',
    'The frontend is divided into multiple HTML pages that map to user workflows. A shared script file handles common API calls, session storage, login, registration, OTP verification, logout, notifications, and role-based authentication checks. Page-specific scripts inside HTML files handle product rendering, cart behavior, RFQ forms, product management, order views, and profile updates.',
    [
      'index.html: landing page with role choice and product search entry.',
      'login.html and register_shopkeeper.html: shopkeeper authentication pages.',
      'company_login.html and register_company.html: company authentication pages.',
      'verify_otp.html: shared OTP verification page.',
      'dashboard.html: shopkeeper search, filters, cart, saved products, and order placement.',
      'my_orders.html: shopkeeper order history.',
      'rfq.html: shopkeeper RFQ creation and quote comparison.',
      'company.html: company incoming order dashboard and statistics.',
      'company_products.html: product creation, editing, deletion, stock, and price tiers.',
      'company_rfqs.html: incoming RFQ and reply management.',
      'company_profile.html and shopkeeper_profile.html: profile update screens.',
    ]);
  paragraphThenPoints('4.3 Backend Implementation',
    'The backend is organized into config, controllers, middleware, models, routes, seed, and utility folders. The server file loads environment variables, creates the Express application, enables CORS, parses JSON, applies rate limiting on authentication, mounts all API routes, handles 404 errors, and starts the server after connecting to MongoDB.',
    [
      'config/db.js connects the application to MongoDB.',
      'middleware/auth.js verifies JWT tokens and checks role access.',
      'routes files define endpoint paths for each module.',
      'controllers contain business logic for each request.',
      'models define database schemas and relationships.',
      'utils/sendEmail.js generates and sends OTP emails.',
      'seed/seed.js creates test companies and product data.',
      'server.js wires middleware, routes, error handling, and startup.',
    ]);
  paragraphThenPoints('4.4 Security Implementation',
    'Security is implemented at multiple basic layers suitable for the project scope. Passwords are never stored in plain text. OTP fields and password fields are excluded from normal queries. Protected routes require a valid Bearer token. Role middleware prevents shopkeepers and companies from accessing each other’s restricted operations.',
    [
      'bcrypt hashes passwords before saving users.',
      'JWT tokens include user id, role, and email.',
      'verifyToken middleware rejects missing, invalid, or expired tokens.',
      'requireRole middleware enforces shopkeeper or company access.',
      'OTP expires after 10 minutes.',
      'Authentication API has rate limiting.',
      'Company product updates verify product ownership before editing or deletion.',
      'Company order status updates verify that the order belongs to the logged-in company.',
    ]);
  paragraphThenPoints('4.5 Testing Techniques and Test Plan',
    'Testing was planned module by module. Since AgencyScout is a web application, functional testing is performed through browser workflows and API response verification. Each user role is tested separately, and then cross-role workflows such as order notifications and RFQ replies are tested together.',
    [
      'Registration test: submit valid and invalid shopkeeper/company forms.',
      'OTP test: verify correct OTP, incorrect OTP, expired OTP, and resend OTP behavior.',
      'Login test: verify verified account login, wrong password, and unverified account restriction.',
      'Product search test: search by keyword, category, price, company, and sorting option.',
      'Profit test: verify calculated profit, profit percentage, and best-deal marker.',
      'Product CRUD test: company creates, edits, and deletes only its own products.',
      'Order test: shopkeeper places order with fewer than 10 boxes and receives validation error.',
      'Order status test: company accepts, declines, and marks delivered.',
      'Stock test: accepted order decreases stock and low stock creates notification.',
      'RFQ test: shopkeeper creates RFQ, company replies, shopkeeper awards reply.',
      'Notification test: unread count, mark one read, and mark all read.',
      'Profile test: user updates allowed fields and changes password.',
    ]);
  paragraphThenPoints('4.6 Installation Instructions',
    'The installation process requires setting up the backend dependencies, configuring environment variables, connecting MongoDB, optionally seeding demo data, and opening the frontend pages. The backend README describes the commands needed to run the API on localhost.',
    [
      'Open terminal in the project folder.',
      'Go to backend directory using cd backend.',
      'Install dependencies using npm install.',
      'Create a .env file with PORT, FRONTEND_URL, MONGO_URI, JWT_SECRET, JWT_EXPIRES, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM.',
      'Run npm run seed to insert sample companies and products if required.',
      'Run npm run dev for development server or npm start for normal server.',
      'Open index.html or serve the frontend through a local static server.',
      'Use http://localhost:5000/api as the backend API base URL.',
    ]);
  paragraphThenPoints('4.7 End User Instructions',
    'End users interact with AgencyScout through role-based pages. A shopkeeper should create an account, verify OTP, search products, compare deals, place orders, and monitor order history. A company should create an account, verify OTP, add products, respond to incoming orders, reply to RFQs, and keep profile and stock information updated.',
    [
      'Shopkeeper: click Continue as Shopkeeper and register or login.',
      'Shopkeeper: verify OTP from email before first login.',
      'Shopkeeper: search products using keywords such as chocolate 20rs.',
      'Shopkeeper: filter by category, price, and sorting option.',
      'Shopkeeper: add products from one company into cart and order at least 10 boxes.',
      'Shopkeeper: use RFQ when a special bulk quote is needed.',
      'Company: click Continue as Company and register or login.',
      'Company: add products with cost, MRP, pieces per box, stock, rating, and tiers.',
      'Company: accept, decline, or deliver incoming orders.',
      'Company: reply to RFQs and watch notifications for new business requests.',
    ]);
  paragraphThenPoints('4.8 Maintenance',
    'Maintenance includes keeping dependencies updated, checking environment configuration, monitoring database records, improving validation, and reviewing logs for errors. Since the code is organized into modules, future maintenance can be performed without changing the whole system at once.',
    [
      'Update npm dependencies when security patches are available.',
      'Keep JWT_SECRET private and strong.',
      'Rotate SMTP App Password if email sending fails or credentials are exposed.',
      'Back up MongoDB data before major schema changes.',
      'Review product indexes if catalogue size grows significantly.',
      'Add automated tests before deploying to production.',
      'Improve logging and monitoring for real-world usage.',
    ]);

  chapter(5, 'Results and Discussions');
  paragraphThenPoints('5.1 User Interface Representation',
    'The user interface of AgencyScout is divided into public pages and authenticated dashboards. The home page introduces the platform and gives role-based entry points. The shopkeeper dashboard emphasizes product search, filtering, comparison, and ordering. The company dashboard emphasizes incoming orders, revenue view, unique shops, product management, and RFQ handling.',
    [
      'Home page displays project branding, role buttons, search bar, and platform statistics.',
      'Authentication pages collect email, password, and required business details.',
      'OTP page collects six-digit verification code and supports resend.',
      'Shopkeeper dashboard shows search panel, filters, grouped product cards, best deals, saved products, and cart.',
      'Company dashboard shows pending orders, accepted count, revenue, unique shops, and order cards.',
      'Product management page provides add/edit modal with pricing, stock, category, and bulk tier fields.',
      'RFQ pages allow quote request, quote reply, and award selection.',
      'Profile pages allow business information updates.',
    ]);
  paragraphThenPoints('5.2 Module Description: Authentication',
    'The authentication module controls registration, OTP verification, login, and session storage. Separate API endpoints are available for shopkeepers and companies. After OTP verification or login, the backend returns a JWT token and user details. The frontend stores session information in localStorage and uses it for protected API requests.',
    [
      'Shopkeeper registration endpoint: POST /api/auth/shopkeeper/register.',
      'Shopkeeper OTP verification endpoint: POST /api/auth/shopkeeper/verify-otp.',
      'Shopkeeper login endpoint: POST /api/auth/shopkeeper/login.',
      'Company registration endpoint: POST /api/auth/company/register.',
      'Company OTP verification endpoint: POST /api/auth/company/verify-otp.',
      'Company login endpoint: POST /api/auth/company/login.',
      'Session keys include token, role, user, userName, and userEmail.',
    ]);
  paragraphThenPoints('5.3 Module Description: Product Search and Comparison',
    'The product module is one of the most important modules because it supports the main purpose of the project. Shopkeepers can search by product name, category, description, or price hint. The backend returns products with populated company details and calculated profit values. Results can be shown grouped by company, as a flat list, as best deals, or as saved products.',
    [
      'Search supports keywords and natural price patterns such as 20rs, Rs 20, and @20.',
      'Filters include category, company, minimum per-piece price, maximum per-piece price, and sort option.',
      'Sort options include profit, price ascending, price descending, rating, and newest.',
      'Best deals endpoint returns highest-profit products.',
      'Company listing endpoint returns verified companies with product counts.',
      'Product records expose virtuals for profit, profitPercent, mrpPerPiece, costPerPiece, and profitPerPiece.',
    ]);
  paragraphThenPoints('5.4 Module Description: Order Management',
    'The order management module converts product comparison into a business transaction. A shopkeeper can add products to cart and place an order for one company at a time. The backend validates product ownership, applies bulk tier pricing, checks minimum order boxes, calculates totals, and creates an order record. Companies can then manage incoming order status.',
    [
      'Minimum order rule: at least 10 boxes total per company order.',
      'Order item stores product snapshot details to preserve historical accuracy.',
      'Total cost, selling value, and profit are calculated before saving order.',
      'Order ID is generated in human-readable format such as AS-1001.',
      'Invoice number is generated when an order is delivered.',
      'Accepted orders decrease stock once.',
      'Order statuses are pending, accepted, declined, and delivered.',
    ]);
  paragraphThenPoints('5.5 Module Description: RFQ Management',
    'The RFQ module supports negotiation and special bulk purchasing needs. A shopkeeper can select a company, category, product, quantity, deadline, and message. The company receives an RFQ notification and can reply with price per box, ETA, credit days, and message. The shopkeeper can compare replies and award one quote.',
    [
      'RFQ creation endpoint: POST /api/rfqs.',
      'Shopkeeper RFQ list endpoint: GET /api/rfqs/my.',
      'Company incoming RFQ endpoint: GET /api/rfqs/incoming.',
      'Company reply endpoint: POST /api/rfqs/:id/replies.',
      'Award reply endpoint: PATCH /api/rfqs/replies/:replyId/award.',
      'RFQ replies are sorted by price per box for comparison.',
      'Each company can have one reply per RFQ through a compound unique index.',
    ]);
  paragraphThenPoints('5.6 Module Description: Notification and Wishlist',
    'Notifications keep both roles informed about important events. Companies receive notifications for new orders and RFQs. Shopkeepers receive notifications for order status changes, RFQ replies, and price drops on saved products. Wishlists allow shopkeepers to save products and later receive alerts when prices drop.',
    [
      'Notifications support unread count and read status.',
      'Notification types include new_order, order_accepted, order_declined, order_delivered, new_rfq, rfq_reply, price_drop, and low_stock.',
      'Wishlist stores shopkeeper, product, and last seen price.',
      'When product cost price decreases, saved-product users receive price drop notifications.',
      'Company receives low-stock notification when accepted orders reduce stock below threshold.',
    ]);
  paragraphThenPoints('5.7 Module Description: Profile Management',
    'Profile management allows users to maintain current business information. The backend determines the model from the authenticated role and only allows specific fields to be updated. Password changes require the old password and a new password with minimum length validation.',
    [
      'Common endpoint GET /api/profile/me returns current user information.',
      'PATCH /api/profile/me updates allowed profile fields.',
      'POST /api/profile/change-password changes password after old password verification.',
      'Shopkeeper editable fields include shop name, owner name, mobile, address, city, pincode, and GSTIN.',
      'Company editable fields include company name, owner name, mobile, address, logo, color, tag, GSTIN, credit days, serviceable pincodes, and ETA map.',
    ]);
  paragraphThenPoints('5.8 Backend Representation',
    'The backend exposes a RESTful API where each module has a base route. Public product browsing endpoints do not require authentication, while protected operations require JWT and sometimes role-specific access. Responses are JSON objects with ok status, message, and relevant data.',
    [
      'Base API service route returns service name and version.',
      'Auth routes are mounted at /api/auth.',
      'Product routes are mounted at /api/products.',
      'Order routes are mounted at /api/orders.',
      'Notification routes are mounted at /api/notifications.',
      'Profile routes are mounted at /api/profile.',
      'Wishlist routes are mounted at /api/wishlists.',
      'RFQ routes are mounted at /api/rfqs.',
      'Error handler returns JSON error responses.',
    ]);
  paragraphThenPoints('5.9 Database Collections',
    'The MongoDB database stores eight main collections. Each collection corresponds to a project model and supports one or more modules. The database design is compact but sufficient for a complete mini-project demonstration of authentication, catalogue browsing, ordering, RFQ, and notifications.',
    [
      'shopkeepers: shopkeeper account, verification, contact, and profile details.',
      'companies: company account, verification, business profile, delivery, and credit details.',
      'products: product catalogue with pricing, stock, category, and virtual profit fields.',
      'orders: order header and embedded item snapshots.',
      'rfqs: quotation requests created by shopkeepers.',
      'rfqreplies: company replies to RFQs.',
      'notifications: event messages for both roles.',
      'wishlists: saved products for shopkeepers.',
    ]);
  paragraphThenPoints('5.10 Snapshot Plan',
    'The actual report should include screenshots captured from the running system. Since screenshots depend on the final local run and available data, this report includes the required snapshot positions and descriptions. The student can paste screenshots under each figure caption before final submission.',
    [
      'Paste home page screenshot under Figure 5.1.',
      'Paste shopkeeper login and OTP screenshots under Figure 5.2.',
      'Paste shopkeeper dashboard product comparison screenshot under Figure 5.3.',
      'Paste cart and order placement modal under Figure 5.4.',
      'Paste my orders page under Figure 5.5.',
      'Paste RFQ creation and quote comparison under Figure 5.6.',
      'Paste company dashboard under Figure 5.7.',
      'Paste company product management modal under Figure 5.8.',
      'Paste MongoDB Compass collection screenshots under Figure 5.9.',
    ]);
  paragraphThenPoints('5.11 Result Discussion',
    'The project successfully demonstrates the selected business problem and provides a working solution. The most important result is that shopkeepers can compare products by profit instead of only seeing selling price. The system also demonstrates complete role separation, secure account verification, order processing, RFQ workflow, and notification-based feedback.',
    [
      'The product search module reduces the time required to identify profitable wholesale options.',
      'The company product management module allows suppliers to keep catalogue data current.',
      'The order module creates structured records with product snapshots and status updates.',
      'The RFQ module adds flexibility for bulk negotiations.',
      'The notification module improves communication between shopkeeper and company roles.',
      'The database schema supports expansion into payment, delivery, review, and admin features.',
    ]);

  chapter(6, 'Summary and Conclusions');
  paragraphThenPoints('6.1 Summary',
    'AgencyScout is a complete mini-project implementation of a role-based wholesale discovery and ordering system. It includes frontend pages for shopkeepers and companies, a backend REST API, MongoDB models, OTP verification, JWT authentication, product comparison, order management, RFQ workflow, wishlist, notifications, and profile management. The project is structured in a way that demonstrates both software engineering design and practical web development.',
    [
      'The project solves the problem of manual wholesale comparison.',
      'The system uses a clear separation between frontend and backend.',
      'The backend is modular with models, controllers, routes, middleware, and utilities.',
      'The frontend provides dashboards and forms for both user roles.',
      'MongoDB stores all major business entities.',
      'Security basics such as password hashing, OTP, and JWT are included.',
      'The project is suitable for demonstration, academic evaluation, and future enhancement.',
    ]);
  paragraphThenPoints('6.2 Conclusions',
    'The conclusion from the project work is that a focused digital platform can make wholesale purchasing more transparent and efficient for small retailers. By combining product search, profit calculation, company comparison, ordering, and RFQ features, AgencyScout creates a useful bridge between shopkeepers and supplier companies. The implementation also shows how modern web technologies can be combined to build a practical B2B application within the scope of a minor project.',
    [
      'AgencyScout improves product comparison by showing profit-oriented information.',
      'The role-based design keeps shopkeeper and company workflows separate and clear.',
      'The RFQ module increases flexibility beyond fixed product catalogue prices.',
      'The notification module improves response awareness for both roles.',
      'The database design supports important relationships such as company-products, shopkeeper-orders, and RFQ-replies.',
      'The project can be extended into a production-grade application with payment, delivery, admin, and analytics modules.',
    ]);

  chapter(7, 'Future Scope');
  paragraphThenPoints('7.1 Future Enhancements',
    'AgencyScout has a strong base for future expansion. The current version demonstrates the main workflows, but a real deployment can add payment, logistics, analytics, admin moderation, document verification, reviews, and mobile application support. These additions would make the system more useful for real shopkeepers and supplier companies.',
    [
      'Add admin dashboard for approving companies, products, categories, and reported users.',
      'Add online payment gateway and invoice download support.',
      'Add delivery tracking with shipment status and expected delivery updates.',
      'Add geolocation-based supplier discovery and serviceable area matching.',
      'Add company verification documents such as GST certificate and business license.',
      'Add product images, barcode details, and batch information.',
      'Add chat or message thread between shopkeeper and company.',
      'Add analytics for profit trends, fast-moving products, and supplier performance.',
      'Add rating and review system after delivered orders.',
      'Add mobile application using React Native or Flutter.',
      'Add automated test suite with unit, integration, and end-to-end tests.',
      'Add deployment using cloud hosting, HTTPS, environment secrets, and monitoring.',
    ]);
  paragraphThenPoints('7.2 Limitations',
    'Every mini-project has scope limitations. AgencyScout currently focuses on essential workflows and avoids complex production requirements. Understanding these limitations is important because it helps define realistic future work and prevents the current academic implementation from being treated as a complete commercial system.',
    [
      'No admin approval workflow is implemented.',
      'No payment gateway or real invoice PDF generation is implemented.',
      'No delivery partner integration is included.',
      'No automated test framework is currently configured.',
      'No image upload storage is included for products.',
      'No role for sales agents or distributors is implemented.',
      'No advanced recommendation engine is implemented.',
      'No production deployment configuration is included in the current project folder.',
    ]);

  frontTitle('Appendix', 'API Endpoint Summary');
  para('This appendix lists the important REST API endpoints used by AgencyScout. Protected endpoints require Authorization: Bearer <JWT>. Some protected endpoints additionally require a specific role, either shopkeeper or company.');
  bullet([
    'POST /api/auth/shopkeeper/register: create shopkeeper account and send OTP.',
    'POST /api/auth/shopkeeper/verify-otp: verify shopkeeper OTP and return token.',
    'POST /api/auth/shopkeeper/resend-otp: resend shopkeeper OTP.',
    'POST /api/auth/shopkeeper/login: login verified shopkeeper.',
    'POST /api/auth/company/register: create company account and send OTP.',
    'POST /api/auth/company/verify-otp: verify company OTP and return token.',
    'POST /api/auth/company/resend-otp: resend company OTP.',
    'POST /api/auth/company/login: login verified company.',
    'GET /api/products: search and filter products.',
    'GET /api/products/categories: list product categories.',
    'GET /api/products/best-deals: list highest-profit products.',
    'GET /api/products/companies: list verified companies and product counts.',
    'GET /api/products/mine: company product list.',
    'POST /api/products: company creates product.',
    'PATCH /api/products/:id: company updates product.',
    'DELETE /api/products/:id: company deletes product.',
    'POST /api/orders: shopkeeper creates order.',
    'GET /api/orders/my: shopkeeper views own orders.',
    'GET /api/orders/incoming: company views incoming orders.',
    'PATCH /api/orders/:id/status: company updates order status.',
    'GET /api/notifications: list notifications.',
    'PATCH /api/notifications/:id/read: mark one notification read.',
    'PATCH /api/notifications/read-all: mark all notifications read.',
    'GET /api/profile/me: get current profile.',
    'PATCH /api/profile/me: update profile.',
    'POST /api/profile/change-password: change password.',
    'GET /api/wishlists: list saved products.',
    'POST /api/wishlists/:productId/toggle: save or remove product.',
    'POST /api/rfqs: shopkeeper creates RFQ.',
    'GET /api/rfqs/my: shopkeeper views RFQs.',
    'GET /api/rfqs/incoming: company views RFQs.',
    'POST /api/rfqs/:id/replies: company replies to RFQ.',
    'PATCH /api/rfqs/replies/:replyId/award: shopkeeper awards quote.',
  ]);

  frontTitle('Appendix', 'Sample Test Cases');
  para('The following sample test cases can be used during project demonstration. Each test case checks an important behavior from the user perspective. More formal testing can be added later through automated testing tools.');
  bullet([
    'TC1: Register shopkeeper with valid details. Expected result: OTP is sent and pending email is saved.',
    'TC2: Register company with missing mobile number. Expected result: validation error is shown.',
    'TC3: Enter wrong OTP. Expected result: verification fails with incorrect OTP message.',
    'TC4: Login before verification. Expected result: user is redirected to OTP page.',
    'TC5: Search chocolate 20rs. Expected result: products matching chocolate and near Rs. 20 per piece are displayed.',
    'TC6: Add fewer than 10 boxes to cart and place order. Expected result: minimum order validation message.',
    'TC7: Company accepts order. Expected result: order status changes and stock decreases.',
    'TC8: Product stock reaches threshold. Expected result: company gets low stock notification.',
    'TC9: Shopkeeper creates RFQ. Expected result: company receives RFQ notification.',
    'TC10: Company replies to RFQ. Expected result: shopkeeper receives quote notification.',
    'TC11: Shopkeeper awards RFQ reply. Expected result: RFQ status changes to awarded.',
    'TC12: User changes password with wrong old password. Expected result: password change fails.',
  ]);

  frontTitle('Bibliography', 'IEEE Style References');
  para('The following references support the technologies and concepts used in AgencyScout. The final accessed date may be updated by the student before submission according to institutional requirements.');
  bullet([
    '[1] MDN Web Docs, "HTML: HyperText Markup Language," Mozilla Developer Network, accessed Apr. 2026.',
    '[2] MDN Web Docs, "CSS: Cascading Style Sheets," Mozilla Developer Network, accessed Apr. 2026.',
    '[3] MDN Web Docs, "Fetch API," Mozilla Developer Network, accessed Apr. 2026.',
    '[4] OpenJS Foundation, "Node.js Documentation," accessed Apr. 2026.',
    '[5] Express.js, "Express Web Framework Documentation," accessed Apr. 2026.',
    '[6] MongoDB, Inc., "MongoDB Manual," accessed Apr. 2026.',
    '[7] Mongoose, "Mongoose ODM Documentation," accessed Apr. 2026.',
    '[8] Auth0, "JSON Web Token Introduction," accessed Apr. 2026.',
    '[9] Nodemailer, "Nodemailer Documentation," accessed Apr. 2026.',
    '[10] OWASP Foundation, "Authentication Cheat Sheet," accessed Apr. 2026.',
  ]);

  frontTitle('List of Publications', 'If Any');
  para('No publication has been submitted or published from this minor project at the time of report preparation. If any paper, poster, technical article, or conference abstract is later submitted, it may be listed in this section before final binding.');
  bullet([
    'Publication title: Not applicable.',
    'Conference or journal: Not applicable.',
    'Status: Not applicable.',
  ]);
}

function docxPara(text, opts = {}) {
  const size = opts.size || 24;
  const bold = opts.bold ? '<w:b/>' : '';
  const jc = opts.align ? `<w:jc w:val="${opts.align}"/>` : '';
  const indent = opts.indent ? `<w:ind w:left="${opts.indent}"/>` : '';
  const spacing = '<w:spacing w:after="160" w:line="360" w:lineRule="auto"/>';
  const pPr = `<w:pPr>${jc}${indent}${spacing}</w:pPr>`;
  return `<w:p>${pPr}<w:r><w:rPr>${bold}<w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`;
}

function docxHeading(text, level) {
  const size = level === 1 ? 32 : level === 2 ? 28 : 24;
  return docxPara(text, { bold: true, size });
}

function docxPageBreak() {
  return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
}

function buildDocumentXml() {
  let body = '';
  for (const s of sections) {
    if (s.type === 'pageBreak') body += docxPageBreak();
    if (s.type === 'heading') body += docxHeading(s.text, s.level);
    if (s.type === 'para') body += docxPara(s.text);
    if (s.type === 'bullet') body += docxPara(`- ${s.text}`, { indent: 720 });
    if (s.type === 'center') body += docxPara(s.text, { align: 'center', bold: s.bold, size: s.size || 24 });
  }
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${body}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="850" w:right="1134" w:bottom="1247" w:left="1701" w:header="170" w:footer="567" w:gutter="0"/>
      <w:cols w:space="708"/>
      <w:docGrid w:linePitch="360"/>
    </w:sectPr>
  </w:body>
</w:document>`;
}

function buildMarkdown() {
  const lines = [];
  for (const s of sections) {
    if (s.type === 'pageBreak') lines.push('\n<div style="page-break-after: always;"></div>\n');
    if (s.type === 'heading') lines.push(`${'#'.repeat(s.level)} ${s.text}\n`);
    if (s.type === 'para') lines.push(`${s.text}\n`);
    if (s.type === 'bullet') lines.push(`- ${s.text}`);
    if (s.type === 'center') lines.push(`# ${s.text}\n`);
  }
  return lines.join('\n');
}

function writeDocxFiles() {
  clean(outDir);
  ensure(path.join(docxRoot, '_rels'));
  ensure(path.join(docxRoot, 'word', '_rels'));
  ensure(path.join(docxRoot, 'docProps'));

  fs.writeFileSync(path.join(docxRoot, '[Content_Types].xml'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`);

  fs.writeFileSync(path.join(docxRoot, '_rels', '.rels'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`);

  fs.writeFileSync(path.join(docxRoot, 'word', '_rels', 'document.xml.rels'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>`);

  fs.writeFileSync(path.join(docxRoot, 'docProps', 'core.xml'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>AGENCYSCOUT Final Report</dc:title>
  <dc:subject>B.Tech CSE Minor Project Report</dc:subject>
  <dc:creator>Codex</dc:creator>
  <cp:lastModifiedBy>Codex</cp:lastModifiedBy>
</cp:coreProperties>`);

  fs.writeFileSync(path.join(docxRoot, 'docProps', 'app.xml'), `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>AgencyScout Report Generator</Application>
</Properties>`);

  fs.writeFileSync(path.join(docxRoot, 'word', 'document.xml'), buildDocumentXml());
  fs.writeFileSync(reportMd, buildMarkdown());
}

buildContent();
writeDocxFiles();
console.log(`Generated markdown: ${reportMd}`);
console.log(`Generated DOCX package folder: ${docxRoot}`);
