package com.ghemit.platform.content.application.port.in;

import java.util.Map;

/** Lecture des textes et images modifiables du site (clé du champ → valeur). */
public interface SiteContentQuery {

	Map<String, String> entries();
}
