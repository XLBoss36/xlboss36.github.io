<?php 
function readViewContent($filepath) {
	$basePath = __DIR__.'/view/';
	
	$safeFile = basename($filepath);
	
	$fullPath = $basePath.$safeFile;
	
	if (file_exists($fullPath)) {
		return file_get_contents($fullPath);
	} else {
		return '<p><strong>Fehler!:</strong>Datei nicht gefunden: '.htmlspecialchars($safeFile).'</p>';
	}
}
