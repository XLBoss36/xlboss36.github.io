<?php
	include 'flaggen.php';

	var_dump($_POST);
	
	$indizes = [random_int(0, 253), 0, 0, 0];
	do {
		$indizes[1] = random_int(0, 253);
	} while ($indizes[1] === $indizes[0]);
	
	do {
		$indizes[2] = random_int(0, 253);
	} while ($indizes[2] === $indizes[0] || $indizes[2] === $indizes[1]);

	do {
		$indizes[3] = random_int(0, 253);
	} while ($indizes[3] === $indizes[0] || $indizes[3] === $indizes[1] || $indizes[3] === $indizes[2]);

	
	
	$auswahl = $countries[$indizes[0]];
	
	$bait = [$countries[$indizes[1]][0], $countries[$indizes[2]][0], $countries[$indizes[3]][0]];

	$vierLänder = [$auswahl[0], $bait[0], $bait[1], $bait[2]];
