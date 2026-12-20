<?php	
	require_once 'NavigationBuilder.php';
	
	$navBuilder = new NavigationBuilder($seite);
	$nav = $navBuilder->render();
