package com.ghemit.platform.content.infrastructure.in.web;

import com.ghemit.platform.content.application.port.in.ManageSiteContentUseCase;
import com.ghemit.platform.content.application.port.in.SiteContentQuery;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Textes et images du site public modifiables depuis l'onglet « Site » du back office. */
@RestController
@RequestMapping("/api/admin/site")
@RequiredArgsConstructor
public class AdminSiteContentController {

	private final SiteContentQuery query;
	private final ManageSiteContentUseCase manage;

	/** Valeurs actuellement personnalisées (clé du champ → valeur) ; les autres champs gardent leur défaut. */
	@GetMapping
	public Map<String, String> entries() {
		return query.entries();
	}

	@PutMapping("/entries")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void put(@RequestBody SiteEntryRequest request) {
		manage.put(request.key(), request.value());
	}

	@DeleteMapping("/entries")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void reset(@RequestParam String key) {
		manage.reset(key);
	}
}
