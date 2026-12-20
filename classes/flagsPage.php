<?php
	class flagsPage extends Page {
		public function __construct() {
			$this->title = 'Flaggen';
			$this->content = readViewContent('flags-content.php');
		}
	}
