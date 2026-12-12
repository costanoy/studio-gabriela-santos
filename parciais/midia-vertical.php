<?php defined('RAIZ') || exit;
/** Item da seção "Protocolo individualizado" da home. Variável: $item (tipo foto ou video). */
$tipo = ($item['tipo'] ?? '') === 'video' ? 'video' : 'foto';
$rotulo_item = trim((string) ($item['rotulo'] ?? ''));
$larg = (int) ($item['largura'] ?? 0);
$alt_px = (int) ($item['altura'] ?? 0);
$encaixe = ($larg > 0 && $alt_px > 0 && abs($larg / $alt_px - 9 / 16) <= 0.02) ? 'ind-cover' : 'ind-contain';
$dim = ($larg > 0 && $alt_px > 0) ? ' width="' . $larg . '" height="' . $alt_px . '"' : '';
?>
          <figure class="ind-item" data-tipo="<?= e($tipo) ?>">
            <div class="ind-quadro">
<?php if ($tipo === 'video'): ?>
              <video class="<?= $encaixe ?>" src="<?= e(url_midia((string) $item['arquivo'])) ?>" poster="<?= e(url_midia((string) $item['poster'])) ?>" muted playsinline preload="none"<?= $dim ?> aria-label="<?= e($rotulo_item !== '' ? $rotulo_item . ' — vídeo' : 'Vídeo do tratamento') ?>"></video>
              <button type="button" class="video-play" onclick="tocarVideo(this)" aria-label="<?= e($rotulo_item !== '' ? 'Reproduzir vídeo: ' . $rotulo_item : 'Reproduzir vídeo') ?>"><svg width="24" height="24" viewBox="0 0 24 24" fill="#FBF3EE" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"></path></svg></button>
<?php else:
    $alt_foto = trim((string) ($item['alt'] ?? ''));
    if ($alt_foto === '') { $alt_foto = $rotulo_item !== '' ? $rotulo_item : 'Foto do tratamento'; } ?>
              <img class="<?= $encaixe ?>" src="<?= e(url_midia((string) $item['arquivo'])) ?>" alt="<?= e($alt_foto) ?>" loading="lazy" decoding="async"<?= $dim ?>>
<?php if (!empty($item['antes_depois'])): ?>
              <span class="ba-etq ind-antes">Antes</span>
              <span class="ba-etq ind-depois">Depois</span>
<?php endif; endif; ?>
            </div>
<?php if ($rotulo_item !== ''): ?>
            <figcaption class="ind-legenda"><?= e($rotulo_item) ?></figcaption>
<?php endif; ?>
          </figure>
