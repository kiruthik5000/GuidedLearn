import Roadmap from "../models/roadmap.js";
import Node from "../models/node.js";
import User from "../models/user.js";
import Question from "../models/question.js";
import sqlQuestion from "../models/sqlQuestion.js";
import UserProgress from "../models/userProgress.js";

// Get all roadmaps
const getRoadmaps = async (req, res) => {
    try {
        const roadmaps = await Roadmap.find().sort({ createdAt: -1 });
        return res.status(200).json(roadmaps);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch roadmaps", error: error.message });
    }
};

// Get roadmap by ID
const getRoadmapById = async (req, res) => {
    try {
        const { id } = req.params;
        const roadmap = await Roadmap.findOne({ id });
        if (!roadmap) {
            return res.status(404).json({ message: "Roadmap not found" });
        }
        return res.status(200).json(roadmap);
    } catch (error) {
        return res.status(500).json({ message: "Failed to fetch roadmap", error: error.message });
    }
};

// Create a new roadmap
const createRoadmap = async (req, res) => {
    try {
        const { id, title, slug, description, category } = req.body;
        if (!id || !title) {
            return res.status(400).json({ message: "id and title are required fields." });
        }

        const newRoadmap = new Roadmap({ id, title, slug, description, category });
        await newRoadmap.save();
        return res.status(201).json(newRoadmap);
    } catch (error) {
        return res.status(500).json({ message: "Failed to create roadmap", error: error.message });
    }
};

const deleteRoadmap = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ message: "id is required." });
        }
        
        // Find and delete the roadmap
        const deletedRoadmap = await Roadmap.findOneAndDelete({ id });
        if (!deletedRoadmap) {
            return res.status(404).json({ message: "Roadmap not found." });
        }
        
        // Delete all associated nodes in this roadmap
        await Node.deleteMany({ roadmapId: id });
        
        return res.status(200).json({ message: "Roadmap and associated nodes deleted successfully" });
    } catch (e) {
        return res.status(500).json({ message: "Failed to delete roadmap", error: e.message });
    }
};

// Clear DB and Seed Web Development Roadmap
const clearAndSeedDB = async (req, res) => {
    try {
        console.log("Database reset API requested.");
        
        // 1. Clear everything
        await User.deleteMany({});
        await Roadmap.deleteMany({});
        await Node.deleteMany({});
        await Question.deleteMany({});
        await sqlQuestion.deleteMany({});
        await UserProgress.deleteMany({});

        const roadmapId = "web-dev-master";

        // 2. Create Roadmap
        const roadmapObj = new Roadmap({
            id: roadmapId,
            title: "Web Development Career Roadmap",
            slug: "web-dev-master",
            description: "A comprehensive journey from the core building blocks of the web to dynamic frontends, server-side APIs, database modeling, and a final assessment.",
            category: "FULLSTACK"
        });
        await roadmapObj.save();

        // 3. Create Nodes
        const nodes = [
            {
                id: "web-dev-1",
                roadmapId: roadmapId,
                parentId: "",
                title: "1. Web Architecture & Networking",
                description: "Understand clients, servers, DNS, HTTP protocols, status codes, and browser page loading cycles.",
                order: 1,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# Web Architecture & Networking\n\nTo build web applications, you must first understand how computers talk to each other across the internet.\n\n## Client-Server Model\n- **Client**: Any device or software (typically a web browser like Chrome or Safari) that requests resources.\n- **Server**: A computer connected to the network that listens for requests, processes logic, and returns resources (HTML, JSON, etc.).\n\n## Domain Name System (DNS)\nDNS acts as the phonebook of the internet. It translates user-friendly domain names (e.g., `google.com`) into computer-friendly IP addresses (e.g., `142.250.190.46`).\n\n## HTTP Protocol & Request/Response Lifecycle\nHypertext Transfer Protocol (HTTP) defines how messages are formatted and transmitted.\n1. **DNS Resolution**: Resolve host name to IP.\n2. **TCP/IP Handshake**: Establish connection between client and server.\n3. **HTTP Request**: The client requests a resource using a method (GET, POST, etc.) and headers.\n4. **HTTP Response**: The server returns a status code (e.g., 200 OK, 404 Not Found) and a body."
            },
            {
                id: "web-dev-2",
                roadmapId: roadmapId,
                parentId: "web-dev-1",
                title: "2. HTML5 Semantic Structure",
                description: "Master document semantic markup tags, layout boxes, attributes, and user input form elements.",
                order: 2,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# HTML5 Semantic Structure\n\nHTML (HyperText Markup Language) is the structural backbone of every web page.\n\n## Semantic HTML elements\nSemantic tags clearly describe their meaning to both the browser and the developer (e.g. `<header>`, `<main>`, `<section>`, `<nav>`, `<article>`, `<aside>`, `<footer>`).\nUsing semantic tags enhances SEO and makes websites accessible to screen readers.\n\n## HTML Forms & User Input\nForms collect user input via input controls:\n- `<form>` tag wraps controls and specifies submit paths.\n- `<input>` fields accept different data types (text, email, password, etc.).\n- Attributes like `required`, `disabled`, and `placeholder` define control behaviors."
            },
            {
                id: "web-dev-3",
                roadmapId: roadmapId,
                parentId: "web-dev-2",
                title: "3. CSS3 Styling & Box Model",
                description: "Learn stylesheet styling selectors, cascade logic, color spaces, the box model, and Flexbox layouts.",
                order: 3,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# CSS3 Styling & Box Model\n\nCSS (Cascading Style Sheets) styles the look and feel of HTML elements.\n\n## The Box Model\nEvery HTML element is rendered as a rectangular box. It consists of:\n1. **Content**: The text/images inside the element.\n2. **Padding**: Transparent space immediately surrounding the content.\n3. **Border**: Wraps the padding and content.\n4. **Margin**: Transparent space outside the border, separating it from other elements.\n\n## Flexbox (One-Dimensional Layouts)\nFlexbox makes it easy to align items along a row or column axis:\n- Set `display: flex;` on the parent container.\n- Use `justify-content` to distribute space along the main axis.\n- Use `align-items` to align items along the cross axis."
            },
            {
                id: "web-dev-4",
                roadmapId: roadmapId,
                parentId: "web-dev-3",
                title: "4. CSS Grid & Responsive Design",
                description: "Master two-dimensional grid layouts, template tracks, media queries, and mobile-first styles.",
                order: 4,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# CSS Grid & Responsive Design\n\n## CSS Grid (Two-Dimensional Layouts)\nGrid lets you define both rows and columns at the same time, unlike Flexbox which is one-dimensional.\n- Define grids using `display: grid;`.\n- Set columns using `grid-template-columns: repeat(3, 1fr);` (where `fr` is a fraction unit).\n- Control grid spacing with the `gap` property.\n\n## Responsive Design & Media Queries\nResponsive layouts adapt to multiple screen viewports (desktop, tablet, mobile).\n- Use `@media` rules to conditionally apply CSS declarations.\n- Example:\n```css\n@media (max-width: 768px) {\n  .container {\n    flex-direction: column;\n  }\n}\n```"
            },
            {
                id: "web-dev-5",
                roadmapId: roadmapId,
                parentId: "web-dev-4",
                title: "5. JavaScript Programming Basics",
                description: "Understand variables, basic types, operations, conditionals, functions, and control flow in JS.",
                order: 5,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# JavaScript Programming Basics\n\nJavaScript is a high-level scripting language that adds logic and interactivity to web pages.\n\n## Variables & Scopes\n- `const`: Block-scoped variable that cannot be reassigned.\n- `let`: Block-scoped variable that can be reassigned.\n- `var`: Function-scoped variable (legacy, avoid).\n\n## Data Types\n- **Primitives**: Number, String, Boolean, null, undefined, Symbol, BigInt.\n- **Reference Types**: Objects, Arrays, Functions.\n\n## Functions\nFunctions encapsulate reusable logic:\n```javascript\n// Arrow Function\nconst add = (a, b) => a + b;\n```"
            },
            {
                id: "web-dev-6",
                roadmapId: roadmapId,
                parentId: "web-dev-5",
                title: "6. DOM Manipulation & Events",
                description: "Query and select elements in the document tree, mutate styles, and capture user actions.",
                order: 6,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# DOM Manipulation & Events\n\nThe Document Object Model (DOM) is an object-oriented representation of the web page.\n\n## Selecting Elements\nUse standard query APIs to fetch elements from the document:\n- `document.getElementById('id')`\n- `document.querySelector('.class-selector')`\n\n## Modifying Elements\nChange element text, HTML content, or inline styles:\n```javascript\nconst element = document.querySelector('h1');\nelement.textContent = 'Hello World!';\nelement.style.color = 'blue';\n```\n\n## Listening to Events\nCapture and handle user interactions (clicks, keyboard keys, input submissions):\n```javascript\nconst btn = document.querySelector('button');\nbtn.addEventListener('click', (event) => {\n  event.preventDefault(); // Stop default browser behaviors\n  console.log('Button clicked!');\n});\n```"
            },
            {
                id: "web-dev-7",
                roadmapId: roadmapId,
                parentId: "web-dev-6",
                title: "7. Asynchronous JavaScript & APIs",
                description: "Learn async event flows, promises, async/await keywords, API fetching, and error handling.",
                order: 7,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# Asynchronous JavaScript & APIs\n\nJavaScript runs in a single-threaded runtime environment. Asynchronous code execution allows it to perform long-running tasks without blocking the main UI thread.\n\n## Promises\nA Promise is an object representing the eventual completion (or failure) of an asynchronous operation.\n- A Promise is in one of three states: `pending`, `fulfilled`, or `rejected`.\n- `.then()` executes on fulfillment; `.catch()` executes on rejection.\n\n## Async / Await\n`async` and `await` syntaxes provide a cleaner way to handle promises:\n```javascript\nasync function fetchUserData() {\n  try {\n    const response = await fetch('https://api.example.com/users');\n    const data = await response.json();\n    console.log(data);\n  } catch (error) {\n    console.error('Error fetching data:', error);\n  }\n}\n```"
            },
            {
                id: "web-dev-8",
                roadmapId: roadmapId,
                parentId: "web-dev-7",
                title: "8. React.js Core & JSX Syntax",
                description: "Understand React component composition, JSX templating rules, rendering lists, and props configuration.",
                order: 8,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# React.js Core & JSX Syntax\n\nReact is an open-source component-based user interface library.\n\n## Components\nReact UI pages are split into modular, reusable building blocks called Components.\n```jsx\nfunction HeaderComponent() {\n  return <header>Welcome to My React App</header>;\n}\n```\n\n## JSX Syntax\nJSX is a syntax extension that looks like HTML inside JavaScript code. JSX compiles down to standard JavaScript function calls. Because it is JavaScript, all expressions must return a single root element (or a fragment `<></>`).\n\n## Props\nProps are read-only properties passed from a parent component down to its child component to configure it."
            },
            {
                id: "web-dev-9",
                roadmapId: roadmapId,
                parentId: "web-dev-8",
                title: "9. React Hooks & Local State",
                description: "Master React state management using useState, side-effects using useEffect, and hook lifecycles.",
                order: 9,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# React Hooks & Local State\n\nHooks let function components tap into React's engine features (like state and lifecycle events).\n\n## State with useState\n`useState` allows components to hold mutable local state variables. Updating state triggers a re-render of the component:\n```jsx\nconst [count, setCount] = useState(0);\n```\nNote that state updates are asynchronous and batched for performance.\n\n## Side-Effects with useEffect\n`useEffect` lets you run side-effects (e.g. data fetching, subscription setup) in components:\n- Passing an empty array `[]` runs the hook once when mounting.\n- Passing values in the array `[dependency]` runs the hook whenever dependencies change.\n- Returning a function from the callback sets up a cleanup function that runs before the component unmounts."
            },
            {
                id: "web-dev-10",
                roadmapId: roadmapId,
                parentId: "web-dev-9",
                title: "10. Node.js & Express Server",
                description: "Build backends running on Node.js using Express routing, middlewares, and body parsing.",
                order: 10,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# Node.js & Express Server\n\nNode.js and Express let you run JavaScript on the server to handle API endpoints and database logic.\n\n## Node.js\nNode.js is an open-source, cross-platform runtime that runs JavaScript code outside the browser using the V8 JavaScript engine. It is event-driven and non-blocking.\n\n## Express.js\nExpress is a minimal web framework for routing HTTP requests:\n- Route definitions: `app.get('/path', callback)`.\n- Middleware: Functions that execute during the request-response lifecycle (e.g., parsing JSON body via `express.json()`). Middleware calls `next()` to hand off control to the next handler."
            },
            {
                id: "web-dev-11",
                roadmapId: roadmapId,
                parentId: "web-dev-10",
                title: "11. Relational & Document Databases",
                description: "Learn database differences, SQL commands, NoSQL document structures, and Mongoose modeling.",
                order: 11,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# Relational & Document Databases\n\nDatabases store and persist application data. There are two primary database models:\n\n## Relational Databases (SQL)\n- Organize data into structural tables with rows and columns.\n- Link tables using foreign key relationships.\n- Use SQL commands (e.g. `SELECT DISTINCT`, `JOIN`) to query data.\n\n## Document Databases (NoSQL - MongoDB)\n- Organize data into flexible, JSON-like document structures rather than tables.\n- Collection mappings are analog to tables, and documents are analog to table rows.\n- Mongoose provides a schema modeling library in Node.js to enforce document validation."
            },
            {
                id: "web-dev-final",
                roadmapId: roadmapId,
                parentId: "web-dev-11",
                title: "12. Final Web Development Assessment",
                description: "Pass this comprehensive 20-question quiz to demonstrate your master-level Web Development skills and complete the roadmap.",
                order: 12,
                isOptional: false,
                contentType: "QUIZ",
                passingScore: 70,
                content: "# Web Development Final Assessment\n\nCongratulations on reaching the final milestone of the Web Development Career Roadmap!\n\nThis 20-question cumulative assessment test covers everything you have learned:\n- Web Architecture & Networking\n- HTML5 & semantic elements\n- CSS Box Model, Flexbox & Grid\n- JavaScript variables, DOM, and async promises\n- React hooks, components, and state management\n- Node.js, Express, and database models\n\nYou must score **70% or higher** (answer at least 14 questions correctly) to pass this assessment and complete the roadmap!"
            }
        ];

        for (const n of nodes) {
            const nodeObj = new Node(n);
            await nodeObj.save();
        }

        // 4. Create Questions
        const questions = [
            // Node 1 (Web Architecture)
            {
                id: "q-wd-1-1",
                nodeId: "web-dev-1",
                questionText: "Which protocol is responsible for resolving a domain name (like google.com) into an IP address?",
                type: "MCQ",
                options: ["Domain Name System (DNS)", "Hypertext Transfer Protocol (HTTP)", "Transmission Control Protocol (TCP)", "File Transfer Protocol (FTP)"],
                correctAnswer: 0
            },
            {
                id: "q-wd-1-2",
                nodeId: "web-dev-1",
                questionText: "What HTTP response status code group represents client-side errors (e.g., Page Not Found)?",
                type: "MCQ",
                options: ["1xx Informationals", "2xx Successes", "3xx Redirects", "4xx Client Errors"],
                correctAnswer: 3
            },

            // Node 2 (HTML5 Structure)
            {
                id: "q-wd-2-1",
                nodeId: "web-dev-2",
                questionText: "Which HTML5 semantic element is most appropriate for a sidebar containing related links or advertisements?",
                type: "MCQ",
                options: ["<section>", "<aside>", "<nav>", "<article>"],
                correctAnswer: 1
            },
            {
                id: "q-wd-2-2",
                nodeId: "web-dev-2",
                questionText: "Which attribute in an <input> tag is used to specify that the field must be filled out before submitting a form?",
                type: "MCQ",
                options: ["required", "disabled", "readonly", "placeholder"],
                correctAnswer: 0
            },

            // Node 3 (CSS3 Styling)
            {
                id: "q-wd-3-1",
                nodeId: "web-dev-3",
                questionText: "Which CSS property defines the space between an element's content and its border?",
                type: "MCQ",
                options: ["margin", "padding", "border-width", "outline"],
                correctAnswer: 1
            },
            {
                id: "q-wd-3-2",
                nodeId: "web-dev-3",
                questionText: "Which flex container property controls how space is distributed between and around flex items along the main axis?",
                type: "MCQ",
                options: ["align-items", "justify-content", "flex-direction", "align-content"],
                correctAnswer: 1
            },

            // Node 4 (CSS Grid)
            {
                id: "q-wd-4-1",
                nodeId: "web-dev-4",
                questionText: "In CSS Grid, what unit represents a fraction of the free space in the grid container?",
                type: "MCQ",
                options: ["px", "%", "em", "fr"],
                correctAnswer: 3
            },
            {
                id: "q-wd-4-2",
                nodeId: "web-dev-4",
                questionText: "What is the primary CSS rule used to apply styles conditionally based on browser viewport size?",
                type: "MCQ",
                options: ["@import", "@support", "@media", "@keyframes"],
                correctAnswer: 2
            },

            // Node 5 (JavaScript Basics)
            {
                id: "q-wd-5-1",
                nodeId: "web-dev-5",
                questionText: "Which keyword introduces block-scoped variables that can be reassigned?",
                type: "MCQ",
                options: ["var", "let", "const", "static"],
                correctAnswer: 1
            },
            {
                id: "q-wd-5-2",
                nodeId: "web-dev-5",
                questionText: "What is the output of console.log(typeof null) in JavaScript?",
                type: "MCQ",
                options: ["null", "undefined", "object", "string"],
                correctAnswer: 2
            },

            // Node 6 (DOM Manipulation)
            {
                id: "q-wd-6-1",
                nodeId: "web-dev-6",
                questionText: "Which document method returns the first element that matches a specified CSS selector?",
                type: "MCQ",
                options: ["document.getElementById", "document.getElementsByClassName", "document.querySelector", "document.querySelectorAll"],
                correctAnswer: 2
            },
            {
                id: "q-wd-6-2",
                nodeId: "web-dev-6",
                questionText: "Which event method prevents the browser's default behavior, such as navigating on link click or submitting a form?",
                type: "MCQ",
                options: ["event.stopPropagation()", "event.preventDefault()", "event.stopImmediatePropagation()", "event.returnValue = false"],
                correctAnswer: 1
            },

            // Node 7 (Async JS)
            {
                id: "q-wd-7-1",
                nodeId: "web-dev-7",
                questionText: "Which Promise method is executed when the promise is successfully resolved?",
                type: "MCQ",
                options: [".then()", ".catch()", ".finally()", ".resolve()"],
                correctAnswer: 0
            },
            {
                id: "q-wd-7-2",
                nodeId: "web-dev-7",
                questionText: "What does the keyword 'await' do in an asynchronous function?",
                type: "MCQ",
                options: ["Immediately rejects the promise", "Pauses execution until the Promise resolves or rejects", "Skips execution of the line", "Returns the promise wrapper"],
                correctAnswer: 1
            },

            // Node 8 (React Core)
            {
                id: "q-wd-8-1",
                nodeId: "web-dev-8",
                questionText: "What are React 'props'?",
                type: "MCQ",
                options: ["Mutable state managed internally by the component", "Immutable inputs passed from parent components to child components", "CSS properties applied to components", "Local storage key-value pairs"],
                correctAnswer: 1
            },
            {
                id: "q-wd-8-2",
                nodeId: "web-dev-8",
                questionText: "Why must React component names start with a capital letter in JSX?",
                type: "MCQ",
                options: ["To enforce cleaner code styling", "To make compiling faster", "To distinguish user-defined components from HTML tags", "It is a requirement of JavaScript's parser"],
                correctAnswer: 2
            },

            // Node 9 (React Hooks)
            {
                id: "q-wd-9-1",
                nodeId: "web-dev-9",
                questionText: "Which Hook allows React function components to store and update local state values?",
                type: "MCQ",
                options: ["useEffect", "useState", "useContext", "useRef"],
                correctAnswer: 1
            },
            {
                id: "q-wd-9-2",
                nodeId: "web-dev-9",
                questionText: "If you want a React useEffect Hook to run only ONCE when the component mounts, what dependency array should you pass?",
                type: "MCQ",
                options: ["No array at all", "Empty array []", "An array containing all component props", "An array containing the state setter"],
                correctAnswer: 1
            },

            // Node 10 (Node & Express)
            {
                id: "q-wd-10-1",
                nodeId: "web-dev-10",
                questionText: "What does Node.js use to run JavaScript outside the browser environment?",
                type: "MCQ",
                options: ["JVM", "V8 JavaScript engine", "Gecko engine", "WebKit engine"],
                correctAnswer: 1
            },
            {
                id: "q-wd-10-2",
                nodeId: "web-dev-10",
                questionText: "In Express, what does the 'next' parameter in a middleware function do when called?",
                type: "MCQ",
                options: ["Ends the HTTP request cycle immediately", "Passes control to the next middleware in the stack", "Redefines the request parameters", "Logs output to the console"],
                correctAnswer: 1
            },

            // Node 11 (Databases)
            {
                id: "q-wd-11-1",
                nodeId: "web-dev-11",
                questionText: "Which of the following database technologies is a NoSQL, document-oriented database?",
                type: "MCQ",
                options: ["PostgreSQL", "MySQL", "SQLite", "MongoDB"],
                correctAnswer: 3
            },
            {
                id: "q-wd-11-2",
                nodeId: "web-dev-11",
                questionText: "In MongoDB, what is a collection analogous to in a traditional relational database?",
                type: "MCQ",
                options: ["A row", "A column", "A table", "An index"],
                correctAnswer: 2
            },

            // Final Assessment (20 Questions for web-dev-final)
            {
                id: "q-f-1",
                nodeId: "web-dev-final",
                questionText: "Which HTTP method is specifically designed to update parts of an existing resource rather than replace it entirely?",
                type: "MCQ",
                options: ["POST", "PUT", "PATCH", "DELETE"],
                correctAnswer: 2
            },
            {
                id: "q-f-2",
                nodeId: "web-dev-final",
                questionText: "Which HTTP status code signifies that the server successfully processed the request, but returned no content?",
                type: "MCQ",
                options: ["200 OK", "204 No Content", "304 Not Modified", "400 Bad Request"],
                correctAnswer: 1
            },
            {
                id: "q-f-3",
                nodeId: "web-dev-final",
                questionText: "What is the main purpose of the CORS mechanism in modern web browsers?",
                type: "MCQ",
                options: ["To compress image files on transfer", "To cache static CSS and JS files", "To prevent websites from loading resources from other domains unless explicitly permitted", "To translate domain names into IP addresses"],
                correctAnswer: 2
            },
            {
                id: "q-f-4",
                nodeId: "web-dev-final",
                questionText: "Which HTML5 tag is used to specify metadata about the HTML document (like author, keywords, charset)?",
                type: "MCQ",
                options: ["<link>", "<meta>", "<script>", "<head>"],
                correctAnswer: 1
            },
            {
                id: "q-f-5",
                nodeId: "web-dev-final",
                questionText: "Which CSS display property renders elements inline but allows setting width and height properties?",
                type: "MCQ",
                options: ["block", "inline", "inline-block", "flex"],
                correctAnswer: 2
            },
            {
                id: "q-f-6",
                nodeId: "web-dev-final",
                questionText: "Which CSS selector selects all <p> elements that are direct children of a <div> element?",
                type: "MCQ",
                options: ["div p", "div + p", "div > p", "div ~ p"],
                correctAnswer: 2
            },
            {
                id: "q-f-7",
                nodeId: "web-dev-final",
                questionText: "Which CSS layout property is best suited for aligning items in columns and rows simultaneously?",
                type: "MCQ",
                options: ["display: block", "display: flex", "display: grid", "display: inline"],
                correctAnswer: 2
            },
            {
                id: "q-f-8",
                nodeId: "web-dev-final",
                questionText: "In JavaScript, what will console.log(0.1 + 0.2 === 0.3) output?",
                type: "MCQ",
                options: ["true", "false", "undefined", "TypeError"],
                correctAnswer: 1
            },
            {
                id: "q-f-9",
                nodeId: "web-dev-final",
                questionText: "What is the primary difference between double equality == and triple equality === in JavaScript?",
                type: "MCQ",
                options: ["== checks both value and data type, while === performs type coercion", "=== checks both value and data type, while == performs type coercion", "=== compares object memory references only", "There is no difference in modern engines"],
                correctAnswer: 1
            },
            {
                id: "q-f-10",
                nodeId: "web-dev-final",
                questionText: "Which JavaScript array method compiles all array elements into a single output value?",
                type: "MCQ",
                options: [".map()", ".filter()", ".forEach()", ".reduce()"],
                correctAnswer: 3
            },
            {
                id: "q-f-11",
                nodeId: "web-dev-final",
                questionText: "What does the Event Loop do in JavaScript's execution environment?",
                type: "MCQ",
                options: ["Loops through array elements continuously", "Listens to client clicks on the DOM", "Manages execution of asynchronous callbacks by moving them from the task queue to the call stack", "Prevents application crashes from infinite recursion"],
                correctAnswer: 2
            },
            {
                id: "q-f-12",
                nodeId: "web-dev-final",
                questionText: "In React, why must you return a single root element from a component's render method or JSX expression?",
                type: "MCQ",
                options: ["To save browser memory", "Because JSX is compiled into a function call that must return a single JavaScript object", "To allow CSS styling", "To support older browsers"],
                correctAnswer: 1
            },
            {
                id: "q-f-13",
                nodeId: "web-dev-final",
                questionText: "What is the output of a React component state update if it is logged immediately after the setter function is called?",
                type: "MCQ",
                options: ["The new state value", "The old state value", "undefined", "A pending Promise"],
                correctAnswer: 1
            },
            {
                id: "q-f-14",
                nodeId: "web-dev-final",
                questionText: "When does the cleanup function returned by a React useEffect effect hook run?",
                type: "MCQ",
                options: ["Immediately after the component mounts", "Right before the component unmounts or before running the effect again", "Only when the component experiences a crash", "Every time any local state changes"],
                correctAnswer: 1
            },
            {
                id: "q-f-15",
                nodeId: "web-dev-final",
                questionText: "What is the primary purpose of the key prop when rendering lists of elements in React?",
                type: "MCQ",
                options: ["Applies specific stylesheet configurations", "Helps React identify which items have changed, been added, or been removed for efficient DOM diffing", "Binds click event handlers automatically", "Persists elements in browser memory"],
                correctAnswer: 1
            },
            {
                id: "q-f-16",
                nodeId: "web-dev-final",
                questionText: "Which Node.js core module provides utilities for working with file and directory paths?",
                type: "MCQ",
                options: ["fs", "path", "http", "os"],
                correctAnswer: 1
            },
            {
                id: "q-f-17",
                nodeId: "web-dev-final",
                questionText: "Which Express method is used to register a middleware function globally for all requests?",
                type: "MCQ",
                options: ["app.get()", "app.post()", "app.use()", "app.all()"],
                correctAnswer: 2
            },
            {
                id: "q-f-18",
                nodeId: "web-dev-final",
                questionText: "What does an Express route handler need to call if it wants to forward the request to error-handling middleware?",
                type: "MCQ",
                options: ["res.send(error)", "throw error", "next(error)", "return error"],
                correctAnswer: 2
            },
            {
                id: "q-f-19",
                nodeId: "web-dev-final",
                questionText: "Which SQL command is used to retrieve only unique (non-duplicate) values from a table column?",
                type: "MCQ",
                options: ["SELECT UNIQUE", "SELECT DISTINCT", "SELECT GROUP", "SELECT ONLY"],
                correctAnswer: 1
            },
            {
                id: "q-f-20",
                nodeId: "web-dev-final",
                questionText: "In MongoDB, what does the $lookup aggregation operator perform?",
                type: "MCQ",
                options: ["A full-text search index", "A left outer join to another collection in the same database", "An upsert operation on a document", "A grouping operation by key"],
                correctAnswer: 1
            }
        ];

        for (const q of questions) {
            const questionObj = new Question(q);
            await questionObj.save();
        }

        // 5. Seed SQL Roadmap & Single SQL Node
        const sqlRoadmapObj = new Roadmap({
            id: "sql-roadmap",
            title: "SQL Query Mastery Roadmap",
            slug: "sql-roadmap",
            description: "Dedicated single-node SQL evaluation roadmap executing live SQLite queries.",
            category: "Database & SQL"
        });
        await sqlRoadmapObj.save();

        const sqlNodeObj = new Node({
            id: "sql-node-1",
            roadmapId: "sql-roadmap",
            parentId: "",
            title: "1. Live SQL Query Evaluation Test",
            description: "Test your SQL querying skills with real-time database snapshot evaluation.",
            order: 1,
            isOptional: false,
            contentType: "SQL_TEST",
            passingScore: 100,
            content: `# Live SQL Query Evaluation Test\n\nWrite and run SQL queries against the isolated **employees** snapshot database.\n\n### Available Database Tables\n- **departments** (\`department_id\`, \`name\`, \`location\`, \`budget\`)\n- **employees** (\`employee_id\`, \`first_name\`, \`last_name\`, \`email\`, \`hire_date\`, \`salary\`, \`department_id\`)\n- **projects** (\`project_id\`, \`name\`, \`department_id\`, \`budget\`, \`status\`)\n- **employee_projects** (\`employee_id\`, \`project_id\`, \`role\`, \`hours_allocated\`)\n- **performance_reviews** (\`review_id\`, \`employee_id\`, \`review_date\`, \`rating\`, \`comments\`)`
        });
        await sqlNodeObj.save();

        const sqlQObj = new sqlQuestion({
            id: "sql-q-1",
            nodeId: "sql-node-1",
            questionText: "Write a SQL query to retrieve the name and location of all departments from the departments table.",
            questionType: "EASY",
            correctQuery: "SELECT name, location FROM departments;",
            snapshots: ["test_v1.db"],
            tableImages: ["employees_table.png", "projects_table.png", "reviews_table.png"],
            points: 1
        });
        await sqlQObj.save();

        // 6. Recreate and enroll the user if user payload exists in the request body
        let responseUser = null;
        if (req.body.user) {
            const { username, email, password } = req.body.user;
            if (username && email && password) {
                const newUser = new User({
                    username,
                    email,
                    password,
                    enrolledRoadmaps: [roadmapId, "sql-roadmap"]
                });
                await newUser.save();
                responseUser = newUser;
                console.log(`Recreated and enrolled user: ${username}`);
            }
        }

        return res.status(200).json({
            message: "Database cleared, Web Development & SQL roadmaps seeded successfully.",
            roadmap: roadmapObj,
            user: responseUser
        });
    } catch (error) {
        console.error("Clear and seed API error:", error);
        return res.status(500).json({ message: "Failed to reset and seed database", error: error.message });
    }
};

export default {
    getRoadmaps,
    getRoadmapById,
    createRoadmap,
    deleteRoadmap,
    clearAndSeedDB
};
