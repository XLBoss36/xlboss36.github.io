<?php
	class carsPage extends Page {
		public function __construct() {
			$this->title = 'Auto-Meta';
			$this->content = readViewContent('cars-content.php');
		}
	}
