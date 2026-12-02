package com.ghemit.platform.content.domain;

import com.ghemit.platform.shared.domain.BusinessRuleViolationException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Textes et images du site public modifiables depuis le back office, rangés
 * dans un seul contenu de réglages : une entrée par champ, la clé étant
 * l'identifiant stable du champ dans le site (« home.hero.title »).
 * Un champ absent prend la valeur par défaut codée dans le site.
 */
public final class SiteContent {

	/** Slug du contenu de réglages qui porte toutes les entrées. */
	public static final String SLUG = "site-content";

	public static final int MAX_KEY_LENGTH = 80;
	public static final int MAX_VALUE_LENGTH = 4000;

	private static final Pattern KEY = Pattern.compile("^[a-z0-9]+([.-][a-z0-9]+)*$");

	private SiteContent() {
	}

	public static String requireKey(String key) {
		if (key == null || key.length() > MAX_KEY_LENGTH || !KEY.matcher(key).matches()) {
			throw new BusinessRuleViolationException("Identifiant de champ invalide : " + key);
		}
		return key;
	}

	public static String requireValue(String value) {
		if (value == null || value.isBlank()) {
			throw new BusinessRuleViolationException("Le contenu ne peut pas être vide : rétablissez la valeur par défaut à la place");
		}
		if (value.length() > MAX_VALUE_LENGTH) {
			throw new BusinessRuleViolationException("Le contenu dépasse " + MAX_VALUE_LENGTH + " caractères");
		}
		return value;
	}

	/** Entrées du contenu de réglages, en chaînes. */
	public static Map<String, String> entries(Payload payload) {
		Map<String, String> entries = new LinkedHashMap<>();
		payload.asMap().forEach((key, value) -> {
			if (value != null) {
				entries.put(key, String.valueOf(value));
			}
		});
		return entries;
	}
}
