<?php
// ===================================================================
// EduExam AI - Backend lưu trữ dữ liệu đơn giản bằng file JSON
// API:
//   POST ?action=save   body: { "key": "...", "data": ... }
//   GET  ?action=load   -> trả về toàn bộ { key: data, ... }
// Dữ liệu được lưu trong thư mục ./data/<key>.json
// ===================================================================

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

$DATA_DIR = __DIR__ . '/data';
if (!is_dir($DATA_DIR)) { @mkdir($DATA_DIR, 0775, true); }

// Chỉ cho phép các key hợp lệ để tránh path traversal
$ALLOWED = ['edu_users', 'edu_classes', 'edu_exams', 'edu_assignments', 'edu_submissions'];

$action = isset($_GET['action']) ? $_GET['action'] : '';

function safe_key($key, $allowed) {
    return in_array($key, $allowed, true) ? $key : null;
}

if ($action === 'save') {
    $raw = file_get_contents('php://input');
    $payload = json_decode($raw, true);
    if (!is_array($payload) || !isset($payload['key'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Thiếu key']);
        exit;
    }
    $key = safe_key($payload['key'], $ALLOWED);
    if ($key === null) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Key không hợp lệ']);
        exit;
    }
    $file = $DATA_DIR . '/' . $key . '.json';
    file_put_contents($file, json_encode($payload['data'], JSON_UNESCAPED_UNICODE));
    echo json_encode(['status' => 'success']);
    exit;
}

if ($action === 'load') {
    $result = [];
    foreach ($ALLOWED as $key) {
        $file = $DATA_DIR . '/' . $key . '.json';
        if (is_file($file)) {
            $result[$key] = json_decode(file_get_contents($file), true);
        } else {
            $result[$key] = null;
        }
    }
    echo json_encode($result, JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(404);
echo json_encode(['status' => 'error', 'message' => 'Action không hợp lệ']);
