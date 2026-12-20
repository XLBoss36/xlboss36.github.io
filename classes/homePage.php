<?php
	class homePage extends Page {
		public function __construct() {
			$this->title = 'Home';
			$this->content = readViewContent('home-content.php');
		}
	}
