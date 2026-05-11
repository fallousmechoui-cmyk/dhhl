<?php

// ─── Config ──────────────────────────────────────────────────────────────────
$IPQS_KEY = '708e6ebcedb25d892405ee55568dd24aeef79596fcb90eb3';
$IPQS_TIMEOUT_MS = 4000;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getClientIp() {
    $headers = [
        'HTTP_X_FORWARDED_FOR',
        'HTTP_X_REAL_IP',
        'REMOTE_ADDR'
    ];
    
    foreach ($headers as $header) {
        if (!empty($_SERVER[$header])) {
            $ipList = explode(',', $_SERVER[$header]);
            $ip = trim($ipList[0]);
            if (!empty($ip)) {
                return $ip;
            }
        }
    }
    return '';
}

// ─── IPQS ────────────────────────────────────────────────────────────────────

function ipqsVerdict($ip, $userAgent, $acceptLanguage) {
    global $IPQS_KEY, $IPQS_TIMEOUT_MS;
    
    $params = http_build_query([
        'strictness' => '0',
        'allow_public_access_points' => 'true',
        'fast' => 'true',
        'lighter_penalties' => 'true',
        'user_agent' => $userAgent,
        'user_language' => $acceptLanguage,
    ]);
    
    $url = "https://ipqs-proxy.agapenissi.workers.dev/ip/{$ip}?{$params}";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT_MS, $IPQS_TIMEOUT_MS);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "X-API-Key: {$IPQS_KEY}"
    ]);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);
    
    if ($response === false || $httpCode < 200 || $httpCode >= 300) {
        $reason = $response === false ? "api_err({$error})" : "api_http_{$httpCode}";
        return ['verdict' => 'allow', 'reason' => $reason];
    }
    
    $data = json_decode($response, true);
    if (!$data || empty($data['success'])) {
        return ['verdict' => 'allow', 'reason' => 'api_fail'];
    }
    
    $score = $data['fraud_score'] ?? 0;
    $conn = $data['connection_type'] ?? '';
    
    $flagNames = [
        'proxy', 'vpn', 'tor', 'active_vpn', 'active_tor',
        'recent_abuse', 'bot_status', 'is_crawler',
        'security_scanner', 'high_risk_attacks',
    ];
    
    $flags = [];
    foreach ($flagNames as $f) {
        if (!empty($data[$f])) {
            $flags[] = $f;
        }
    }
    
    $tag = "{$conn}:{$score}" . (!empty($flags) ? '|' . implode(',', $flags) : '');
    
    if ($conn === 'Data Center') {
        return ['verdict' => 'block', 'reason' => "datacenter({$tag})"];
    }
    
    return ['verdict' => 'allow', 'reason' => $tag];
}

// ─── Middleware ───────────────────────────────────────────────────────────────

function runMiddleware() {
    $requestUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    
    // Only run on the root path
    if ($requestUri !== '/') {
        return;
    }
    
    // Already verified this session → pass
    if (isset($_COOKIE['_ok']) && $_COOKIE['_ok'] === '1') {
        return;
    }
    
    // IPQS check
    $ip = getClientIp();
    if (!$ip) {
        setcookie('_ok', '1', [
            'expires' => time() + 14400, // 4 hours
            'path' => '/',
            'httponly' => true,
            'secure' => true,
            'samesite' => 'Lax',
        ]);
        return;
    }
    
    $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? '';
    $acceptLang = $_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '';
    
    $result = ipqsVerdict($ip, $userAgent, $acceptLang);
    
    // Log verdict
    error_log("[prefilter] {$ip} | {$result['verdict']} | {$result['reason']}");
    
    if ($result['verdict'] === 'block') {
        // Serve the decoy page
        if (file_exists(__DIR__ . '/decoy.html')) {
            readfile(__DIR__ . '/decoy.html');
        } else {
            http_response_code(403);
            echo "Forbidden";
        }
        exit;
    }
    
    // Allow — set verification cookie for 4 hours
    setcookie('_ok', '1', [
        'expires' => time() + 14400,
        'path' => '/',
        'httponly' => true,
        'secure' => true,
        'samesite' => 'Lax',
    ]);
}

runMiddleware();
