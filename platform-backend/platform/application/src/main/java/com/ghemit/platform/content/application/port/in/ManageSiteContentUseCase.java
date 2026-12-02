package com.ghemit.platform.content.application.port.in;

/** Modification des textes et images du site depuis le back office, champ par champ. */
public interface ManageSiteContentUseCase {

	/** Remplace la valeur d'un champ. */
	void put(String key, String value);

	/** Rétablit la valeur par défaut d'un champ. */
	void reset(String key);
}
