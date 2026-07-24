<?php
// LeadDesk Mini Local Server Router for PHP Built-In Server

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$publicDir = __DIR__ . '/public';
$dbFile = __DIR__ . '/leaddesk_data.json';

// Static file MIME types
$mimeTypes = [
    'css' => 'text/css',
    'js' => 'application/javascript',
    'html' => 'text/html',
    'svg' => 'image/svg+xml',
    'png' => 'image/png',
    'jpg' => 'image/jpeg',
    'json' => 'application/json'
];

// Helper to read DB
function getDb($dbFile) {
    if (!file_exists($dbFile)) {
        $initial = [
            "admin" => [
                "id" => "admin-1",
                "email" => "admin@digitalheroes.com",
                "password" => "AdminPass123!",
                "name" => "Digital Heroes Admin"
            ],
            "leads" => [
                [
                    "id" => "lead-101",
                    "name" => "Sophia Martinez",
                    "email" => "sophia@luxedeco.com",
                    "budget" => "$5,000 - $10,000",
                    "message" => "Looking for a complete Shopify redesign with custom Liquid sections and speed optimization.",
                    "status" => "New",
                    "created_at" => date('c', time() - 86400 * 2)
                ],
                [
                    "id" => "lead-102",
                    "name" => "Marcus Vance",
                    "email" => "marcus@vancethreads.co",
                    "budget" => "$10,000+",
                    "message" => "We need custom headless Shopify integration and ERP sync for our streetwear brand.",
                    "status" => "Contacted",
                    "created_at" => date('c', time() - 86400 * 5)
                ],
                [
                    "id" => "lead-103",
                    "name" => "Elena Rostova",
                    "email" => "elena@glowskin.io",
                    "budget" => "$2,500 - $5,000",
                    "message" => "Need CRO audit and subscription bundle feature added to our existing store.",
                    "status" => "Closed",
                    "created_at" => date('c', time() - 86400 * 10)
                ]
            ]
        ];
        file_put_contents($dbFile, json_encode($initial, JSON_PRETTY_PRINT));
        return $initial;
    }
    return json_decode(file_get_contents($dbFile), true);
}

// Helper to save DB
function saveDb($dbFile, $data) {
    file_put_contents($dbFile, json_encode($data, JSON_PRETTY_PRINT));
}

// Helper for JSON Response
function jsonResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

// Check Auth Header/Cookie
function checkAuth() {
    $token = $_COOKIE['leaddesk_token'] ?? null;
    if (!$token && isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $parts = explode(' ', $_SERVER['HTTP_AUTHORIZATION']);
        if (count($parts) === 2 && strtolower($parts[0]) === 'bearer') {
            $token = $parts[1];
        }
    }
    if (!$token || strpos($token, 'valid_admin_token') === false) {
        jsonResponse(["success" => false, "error" => "Unauthorized access. Admin credentials required."], 401);
    }
}

// --------------------------------------------------
// ROUTING
// --------------------------------------------------

// 1. API Endpoints
if (strpos($uri, '/api/') === 0) {
    $method = $_SERVER['REQUEST_METHOD'];
    $rawInput = file_get_contents('php://input');
    $input = json_decode($rawInput, true) ?? [];

    // POST /api/leads (Public Form Submission)
    if ($uri === '/api/leads' && $method === 'POST') {
        $name = trim($input['name'] ?? '');
        $email = trim($input['email'] ?? '');
        $budget = trim($input['budget'] ?? '');
        $message = trim($input['message'] ?? '');

        $errors = [];
        if (strlen($name) < 2) $errors['name'] = 'Full name must be at least 2 characters.';
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'Please enter a valid email address.';
        if (empty($budget)) $errors['budget'] = 'Please select a budget range.';
        if (strlen($message) < 10) $errors['message'] = 'Message must be at least 10 characters.';

        if (!empty($errors)) {
            jsonResponse(["success" => false, "error" => "Validation failed", "errors" => $errors], 400);
        }

        $db = getDb($dbFile);
        $newLead = [
            "id" => "lead-" . round(microtime(true) * 1000),
            "name" => htmlspecialchars($name),
            "email" => htmlspecialchars($email),
            "budget" => htmlspecialchars($budget),
            "message" => htmlspecialchars($message),
            "status" => "New",
            "created_at" => date('c')
        ];

        array_unshift($db['leads'], $newLead);
        saveDb($dbFile, $db);

        jsonResponse(["success" => true, "message" => "Inquiry submitted successfully.", "lead" => $newLead], 201);
    }

    // POST /api/auth/login
    if ($uri === '/api/auth/login' && $method === 'POST') {
        $email = trim($input['email'] ?? '');
        $password = $input['password'] ?? '';

        $db = getDb($dbFile);
        if ($email === $db['admin']['email'] && $password === $db['admin']['password']) {
            $token = 'valid_admin_token_' . time();
            setcookie('leaddesk_token', $token, time() + 86400, '/');
            jsonResponse([
                "success" => true,
                "token" => $token,
                "user" => ["email" => $db['admin']['email'], "name" => $db['admin']['name']]
            ]);
        } else {
            jsonResponse(["success" => false, "error" => "Invalid admin credentials."], 401);
        }
    }

    // POST /api/auth/logout
    if ($uri === '/api/auth/logout' && $method === 'POST') {
        setcookie('leaddesk_token', '', time() - 3600, '/');
        jsonResponse(["success" => true, "message" => "Logged out."]);
    }

    // GET /api/leads (Protected Admin List)
    if ($uri === '/api/leads' && $method === 'GET') {
        checkAuth();
        $db = getDb($dbFile);
        $leads = $db['leads'];

        $search = strtolower($_GET['search'] ?? '');
        $status = $_GET['status'] ?? '';

        if (!empty($status) && $status !== 'All') {
            $leads = array_values(array_filter($leads, function($l) use ($status) {
                return strcasecmp($l['status'], $status) === 0;
            }));
        }

        if (!empty($search)) {
            $leads = array_values(array_filter($leads, function($l) use ($search) {
                return strpos(strtolower($l['name']), $search) !== false ||
                       strpos(strtolower($l['email']), $search) !== false ||
                       strpos(strtolower($l['message']), $search) !== false ||
                       strpos(strtolower($l['budget']), $search) !== false;
            }));
        }

        $all = $db['leads'];
        $stats = [
            "total" => count($all),
            "new" => count(array_filter($all, fn($l) => $l['status'] === 'New')),
            "contacted" => count(array_filter($all, fn($l) => $l['status'] === 'Contacted')),
            "closed" => count(array_filter($all, fn($l) => $l['status'] === 'Closed'))
        ];

        jsonResponse(["success" => true, "stats" => $stats, "leads" => $leads]);
    }

    // PATCH or POST /api/leads/{id} (Update Status)
    if (preg_match('#^/api/leads/([^/]+)$#', $uri, $matches)) {
        checkAuth();
        $leadId = $matches[1];
        $newStatus = $input['status'] ?? '';

        if (!in_array($newStatus, ['New', 'Contacted', 'Closed'])) {
            jsonResponse(["success" => false, "error" => "Invalid status."], 400);
        }

        $db = getDb($dbFile);
        $updated = null;
        foreach ($db['leads'] as &$l) {
            if ($l['id'] === $leadId) {
                $l['status'] = $newStatus;
                $updated = $l;
                break;
            }
        }

        if ($updated) {
            saveDb($dbFile, $db);
            jsonResponse(["success" => true, "lead" => $updated]);
        } else {
            jsonResponse(["success" => false, "error" => "Lead not found."], 404);
        }
    }

    jsonResponse(["success" => false, "error" => "Endpoint not found"], 404);
}

// 2. HTML Page Routes
if ($uri === '/' || $uri === '/index.html') {
    header('Content-Type: text/html');
    readfile($publicDir . '/index.html');
    exit;
}

if ($uri === '/login' || $uri === '/login.html') {
    header('Content-Type: text/html');
    readfile($publicDir . '/login.html');
    exit;
}

if ($uri === '/admin' || $uri === '/admin.html') {
    header('Content-Type: text/html');
    readfile($publicDir . '/admin.html');
    exit;
}

// 3. Static Assets
$filePath = $publicDir . $uri;
if (file_exists($filePath) && !is_dir($filePath)) {
    $ext = pathinfo($filePath, PATHINFO_EXTENSION);
    if (isset($mimeTypes[$ext])) {
        header('Content-Type: ' . $mimeTypes[$ext]);
    }
    readfile($filePath);
    exit;
}

// 404 Fallback
http_response_code(404);
echo "404 Not Found";
