<?php
	require_once 'homePage.php';
	require_once 'carsPage.php';
	require_once 'flagsPage.php';
	require_once 'streetlinesPage.php';
	

	class PageFactory {
		public static function create(string $seite): Page {
			return match ($seite) {
				'streetlines'	=> new streetlinesPage(),
				'flags' 		=> new flagsPage(),
				'cars' 			=> new carsPage(),
				default 		=> new homePage(),
			};	
		}	
	}
