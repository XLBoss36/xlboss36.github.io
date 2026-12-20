<?php
	$seite = !is_null($seite) ? $seite : 'html';

	
	require_once 'reader.php';
	require_once 'classes/Page.php';
	require_once 'classes/PageFactory.php';
	
	$page = PageFactory::create($seite);
	
	$infos = [$page->getTitle(), $page->getContent()];
	$title = $infos[0];
	$content = $infos[1];
	
	preg_match_all('/##(\w+)##/', $html, $matches);
		
	$replacements = [
		'title' => $title, 
		'navigation' => $nav, 
		'content' => $content,
	];
	

	foreach ($matches[1] as $key => $value) {
		$replaceValue = $replacements[$value] ?? 'Fehler';
		$html = str_replace($matches[0][$key], $replaceValue, $html);
	}
	
	if (empty($_POST)) {
		include 'daten/selection.php';
		$Land = $auswahl[0];
		shuffle($vierLänder);
		/*$guess = [0, 0, 0, 0];
		for ($i = 1; $i <= 4; $i++) {
			$key = 'guess'.$i;
			if (isset($_POST[$key])) {
				$guess[$i] = $_POST[$key];
			}
		}*/
		$bild = $auswahl[1];
	} else {
		require_once 'daten/flaggen.php';
		$Land = $_POST['auswahl'];
		$guess = $_POST['guess'] ?? null;
		$vierLänder = explode(",", $_POST['flags']);
		$bild =  $countries[array_search($Land, array_column($countries, 0))][1];
	}
	
	
	$html = str_replace('##flagge##', '<img class="flagimg" src="daten/'.$bild.'">', $html);
	$html = str_replace('##land1##', $vierLänder[0], $html);
	$html = str_replace('##land2##', $vierLänder[1], $html);
	$html = str_replace('##land3##', $vierLänder[2], $html);
	$html = str_replace('##land4##', $vierLänder[3], $html);
	$html = str_replace('##auswahl##', $Land, $html);
	
	

	for ($i = 0; $i > 4; $i++) {
		if ($guess[$i] === $Land) {
			$html = str_replace('##id'.$i.'##', 'richtig', $html);
		} else {
			$html = str_replace('##id'.$i.'##', 'falsch', $html);
		}
	}
	
	## $html = 
	
	echo $html;
