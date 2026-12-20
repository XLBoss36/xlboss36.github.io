<?php
			$seite = $_GET['seite'] ?? 'home';
			$html = file_get_contents('view/template.html', true);
			
			include 'navigation.php'; 
				
			include 'view.php';
