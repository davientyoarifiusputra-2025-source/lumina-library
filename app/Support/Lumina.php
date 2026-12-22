<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use PDO;
use PDOException;

class Lumina
{
    // Panggil stored procedure, kembalikan hasilnya sebagai array
    public static function call(string $sp, array $params = []): array
    {
        $pdo = DB::connection('lumina')->getPdo();
        $marks = implode(',', array_fill(0, count($params), '?'));

        $stmt = $pdo->prepare("CALL {$sp}({$marks})");
        $stmt->execute($params);                    // parameter di-bind, aman dari SQL injection

        $rows = $stmt->columnCount() ? $stmt->fetchAll(PDO::FETCH_ASSOC) : [];
        $stmt->closeCursor();                       // wajib setelah CALL

        return $rows;
    }

    // Ambil pesan SIGNAL dari SP, misalnya "Vendor dengan nama tersebut sudah ada!"
    public static function message(PDOException $e): string
    {
        return $e->errorInfo[2] ?? $e->getMessage();
    }
}
