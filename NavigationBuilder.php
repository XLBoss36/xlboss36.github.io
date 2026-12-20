<?php
	class NavigationBuilder {
		private string $seite;
		
		public function __construct(string $seite) {
				$this->seite = $seite;
		}
		
		public function render(): string {
				$items = [
					['flags', 'Flaggen'],
					['cars', 'Auto-Meta'],
					['streetlines', 'Straßenlinien'],
					['home', 'HomePage'],
				];
				
				$nav  = 	'<div class="container my-3">';
				$nav .= 		'<div style="padding: 10px; box-shadow: 2px 2px 2px;" class="bg-primary rounded">';
				$nav .=				'<div class="d-flex justify-content-center gap-4">';
				
				foreach ($items as [$page, $lable]) {
						$active = $this->seite === $page ? 'nav-link text-white' : 'nav-link text-dark';
						$nav .= '<a href="index.php?seite='.$page.'" class="'.$active.'">'.$lable.'</a>';
				}
				
				$nav .= '</div></div></div>';
				return $nav;
		}
	}
