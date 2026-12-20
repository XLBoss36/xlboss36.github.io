<?php
	abstract class Page {
		protected string $title;
		protected string $content;
		
		public function getTitle(): string {
			return $this->title;
		}
	
		public function getContent(): string {
			return $this->content;
		}
	}
	
	
