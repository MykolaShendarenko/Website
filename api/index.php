<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/', $origin) === 1) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    header('Access-Control-Allow-Methods: GET, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    http_response_code(204);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    header('Allow: GET, OPTIONS');
    echo json_encode(['error' => 'Дозволено лише GET-запити.'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $database = new PDO('sqlite:' . __DIR__ . DIRECTORY_SEPARATOR . 'catalog.sqlite');
    $database->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $database->exec(
        'CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            category_label TEXT NOT NULL,
            price INTEGER NOT NULL,
            image TEXT NOT NULL,
            specs TEXT NOT NULL,
            spec_labels TEXT NOT NULL
        )'
    );

    $productCount = (int) $database->query('SELECT COUNT(*) FROM products')->fetchColumn();
    if ($productCount === 0) {
        $products = [
            [1, 'Apex Monza GT', 'sport', 'Спорткар', 145000, 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80', ['3.1 с', '640 к.с.', '4.0L V8'], ['0–100', 'Потужність', 'Двигун']],
            [2, 'Apex Volt Aero', 'electric', 'Електромобіль', 110000, 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=800&q=80', ['2.7 с', '620 км', '100 кВт'], ['0–100', 'Запас ходу', 'Батарея']],
            [3, 'Apex Terra X-Force', 'suv', 'Позашляховик', 128000, 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80', ['4.4 с', '510 к.с.', 'AWD'], ['0–100', 'Потужність', 'Привід']],
            [4, 'Apex Spectre S', 'sport', 'Спорткар', 132000, 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80', ['3.4 с', '580 к.с.', 'Biturbo'], ['0–100', 'Потужність', 'Двигун']],
            [5, 'Apex Eon GT', 'electric', 'Електромобіль', 98000, 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80', ['3.8 с', '540 км', '88 кВт'], ['0–100', 'Запас ходу', 'Батарея']],
            [6, 'Apex Summit LX', 'suv', 'Позашляховик', 154000, 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80', ['4.1 с', '560 к.с.', 'AWD'], ['0–100', 'Потужність', 'Привід']],
            [7, 'Apex Vortex R', 'sport', 'Спорткар', 178000, 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80', ['2.9 с', '710 к.с.', 'V8 Twin Turbo'], ['0–100', 'Потужність', 'Двигун']],
            [8, 'Apex Terra E', 'electric', 'Електромобіль', 121000, 'https://images.unsplash.com/photo-1592805723127-0047d6b3b8c5?auto=format&fit=crop&w=800&q=80', ['4.6 с', '590 км', '102 кВт'], ['0–100', 'Запас ходу', 'Батарея']],
        ];
        $insert = $database->prepare(
            'INSERT INTO products (id, name, category, category_label, price, image, specs, spec_labels)
             VALUES (:id, :name, :category, :category_label, :price, :image, :specs, :spec_labels)'
        );

        $database->beginTransaction();
        foreach ($products as $product) {
            $insert->execute([
                ':id' => $product[0],
                ':name' => $product[1],
                ':category' => $product[2],
                ':category_label' => $product[3],
                ':price' => $product[4],
                ':image' => $product[5],
                ':specs' => json_encode($product[6], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
                ':spec_labels' => json_encode($product[7], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
            ]);
        }
        $database->commit();
    }

    $rows = $database->query(
        'SELECT id, name, category, category_label, price, image, specs, spec_labels
         FROM products ORDER BY id'
    )->fetchAll(PDO::FETCH_ASSOC);
    $catalog = array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'name' => $row['name'],
            'category' => $row['category'],
            'categoryLabel' => $row['category_label'],
            'price' => (int) $row['price'],
            'image' => $row['image'],
            'specs' => json_decode($row['specs'], true, 512, JSON_THROW_ON_ERROR),
            'specLabels' => json_decode($row['spec_labels'], true, 512, JSON_THROW_ON_ERROR),
        ];
    }, $rows);

    echo json_encode(['data' => $catalog], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
} catch (Throwable $error) {
    error_log('Catalog API error: ' . $error->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Не вдалося завантажити каталог. Перевірте налаштування PHP та SQLite.'], JSON_UNESCAPED_UNICODE);
}
