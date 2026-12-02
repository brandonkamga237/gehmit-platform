package com.ghemit.platform.content.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.ghemit.platform.content.domain.ContentItem;
import com.ghemit.platform.content.domain.ContentItemId;
import com.ghemit.platform.content.domain.ContentItemRepository;
import com.ghemit.platform.content.domain.ContentType;
import com.ghemit.platform.shared.domain.BusinessRuleViolationException;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class SiteContentServiceTest {

	private final InMemoryContent repository = new InMemoryContent();
	private final SiteContentService service = new SiteContentService(repository);
	private final PublicContentService publicContent = new PublicContentService(repository);

	@Test
	void sans_personnalisation_le_site_garde_ses_valeurs_par_defaut() {
		assertThat(service.entries()).isEmpty();
		assertThat(publicContent.publicContent().site()).isEmpty();
	}

	@Test
	void un_champ_modifie_est_servi_au_site_public() {
		service.put("home.hero.title", "Un nouveau titre");

		assertThat(publicContent.publicContent().site()).containsEntry("home.hero.title", "Un nouveau titre");
	}

	@Test
	void deux_champs_modifies_successivement_coexistent() {
		service.put("home.hero.title", "Titre");
		service.put("contact.lede", "Réponse rapide");

		assertThat(service.entries()).containsOnlyKeys("home.hero.title", "contact.lede");
		assertThat(repository.findByType(ContentType.SETTING)).hasSize(1);
	}

	@Test
	void retablir_un_champ_ne_touche_pas_aux_autres() {
		service.put("home.hero.title", "Titre");
		service.put("contact.lede", "Réponse rapide");

		service.reset("home.hero.title");

		assertThat(service.entries()).containsOnlyKeys("contact.lede");
	}

	@Test
	void retablir_un_champ_jamais_modifie_est_sans_effet() {
		service.reset("home.hero.title");

		assertThat(service.entries()).isEmpty();
	}

	@Test
	void refuse_un_identifiant_de_champ_invalide() {
		assertThatThrownBy(() -> service.put("Home Hero!", "x")).isInstanceOf(BusinessRuleViolationException.class);
		assertThatThrownBy(() -> service.put(null, "x")).isInstanceOf(BusinessRuleViolationException.class);
	}

	@Test
	void refuse_un_contenu_vide_ou_trop_long() {
		assertThatThrownBy(() -> service.put("home.hero.title", "  ")).isInstanceOf(BusinessRuleViolationException.class);
		assertThatThrownBy(() -> service.put("home.hero.title", "x".repeat(4001)))
				.isInstanceOf(BusinessRuleViolationException.class);
	}

	private static final class InMemoryContent implements ContentItemRepository {
		private final List<ContentItem> store = new ArrayList<>();

		@Override
		public List<ContentItem> findByType(ContentType type) {
			return store.stream().filter(i -> i.type() == type).toList();
		}

		@Override
		public Optional<ContentItem> findByTypeAndSlug(ContentType type, String slug) {
			return store.stream().filter(i -> i.type() == type && Objects.equals(i.slug(), slug)).findFirst();
		}

		@Override
		public Optional<ContentItem> findById(ContentItemId id) {
			return store.stream().filter(i -> i.id().equals(id)).findFirst();
		}

		@Override
		public ContentItem save(ContentItem item) {
			store.removeIf(i -> i.id().equals(item.id()));
			store.add(item);
			return item;
		}

		@Override
		public void delete(ContentItem item) {
			store.removeIf(i -> i.id().equals(item.id()));
		}

		@Override
		public long count() {
			return store.size();
		}
	}
}
