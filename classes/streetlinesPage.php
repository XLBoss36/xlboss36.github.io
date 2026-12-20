<?php
	class streetlinesPage extends Page {
		public function __construct() {
			$this->title = 'Straßenlinien';
			$this->content = readViewContent('streetlines-content.php');
		}
	}
