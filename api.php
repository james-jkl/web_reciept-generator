<?php
header('Content-Type: application/json');
require 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

// 1. FETCH ALL SAVED RECEIPTS
if ($method === 'GET') {
    $stmt = $pdo->query("SELECT * FROM receipts ORDER BY created_at DESC");
    $rows = $stmt->fetchAll();
    
    foreach ($rows as &$row) {
        $row['items'] = json_decode($row['items'], true);
    }
    echo json_encode($rows);
    exit;
}

// 2. SAVE OR UPDATE A RECEIPT
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $sql = "INSERT INTO receipts 
            (id, biz_name, biz_contact, biz_address, receipt_date, cust_name, pay_method, tax_rate, discount_amt, items, grand_total)
            VALUES (:id, :biz_name, :biz_contact, :biz_address, :receipt_date, :cust_name, :pay_method, :tax_rate, :discount_amt, :items, :grand_total)
            ON DUPLICATE KEY UPDATE
            biz_name = VALUES(biz_name),
            biz_contact = VALUES(biz_contact),
            biz_address = VALUES(biz_address),
            receipt_date = VALUES(receipt_date),
            cust_name = VALUES(cust_name),
            pay_method = VALUES(pay_method),
            tax_rate = VALUES(tax_rate),
            discount_amt = VALUES(discount_amt),
            items = VALUES(items),
            grand_total = VALUES(grand_total)";
            
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':id'           => $data['id'],
        ':biz_name'     => $data['bizName'],
        ':biz_contact'  => $data['bizContact'],
        ':biz_address'  => $data['bizAddress'],
        ':receipt_date' => $data['date'],
        ':cust_name'    => $data['custName'],
        ':pay_method'   => $data['payMethod'],
        ':tax_rate'     => $data['taxRate'],
        ':discount_amt' => $data['discountAmt'],
        ':items'        => json_encode($data['items']),
        ':grand_total'  => $data['grandTotal']
    ]);

    echo json_encode(['status' => 'success']);
    exit;
}

// 3. DELETE ONE OR ALL RECEIPTS
if ($method === 'DELETE') {
    if (isset($_GET['id'])) {
        $stmt = $pdo->prepare("DELETE FROM receipts WHERE id = :id");
        $stmt->execute([':id' => $_GET['id']]);
    } else {
        $pdo->exec("TRUNCATE TABLE receipts");
    }
    echo json_encode(['status' => 'deleted']);
    exit;
}
?>
