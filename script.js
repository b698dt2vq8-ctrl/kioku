/* ——— AÑO ACTUAL ——— */
document.getElementById('year').textContent = new Date().getFullYear();

/* ——— NAVBAR SCROLL ——— */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
});

/* ——— HAMBURGER ——— */
const hamburger = document.getElementById('hamburger');
const navMobile = document.getElementById('navMobile');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navMobile.classList.toggle('open');
});
function closeMobileMenu() {
  hamburger.classList.remove('active');
  navMobile.classList.remove('open');
}

/* ——— REVEAL ON SCROLL ——— */
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), i * 80);
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
revealEls.forEach(el => observer.observe(el));

/* ——— ESTADO DEL MODAL ——— */
let currentStep = 0;
let selectedPlan = '';
let clientName = '';

/* ——— ABRIR/CERRAR MODAL ——— */
function openModal(plan) {
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  if (plan) selectPlan(plan);
}
function openModalWithPlan(plan) {
  openModal();
  if (currentStep === 1) selectPlan(plan);
  else {
    selectedPlan = plan;
    highlightPlan(plan);
  }
}
function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
  resetModal();
}
function handleOverlayClick(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModal();
}
function resetModal() {
  currentStep = 0;
  selectedPlan = '';
  clientName = '';
  document.getElementById('step2').innerHTML = '';
  document.getElementById('successScreen').classList.remove('active');
  document.getElementById('formContent').style.display = '';
  document.getElementById('clientName').value = '';
  document.querySelectorAll('.plan-option').forEach(p => p.classList.remove('selected'));
  showStep(0);
}

/* ——— NAVEGACIÓN PASOS ——— */
function showStep(n) {
  document.querySelectorAll('.form-step').forEach((s, i) => {
    s.classList.toggle('active', i === n);
  });
  for (let i = 0; i < 3; i++) {
    const d = document.getElementById('dot' + i);
    if (i < n) { d.classList.add('done'); d.classList.remove('active'); }
    else if (i === n) { d.classList.add('active'); d.classList.remove('done'); }
    else { d.classList.remove('active', 'done'); }
  }
  document.getElementById('btnBack').style.display = n > 0 ? '' : 'none';
  const btnNext = document.getElementById('btnNext');
  btnNext.textContent = n < 2 ? 'Continuar →' : 'Generar PDF y enviar por WhatsApp 📎';
}

function nextStep() {
  if (currentStep === 0) {
    clientName = document.getElementById('clientName').value.trim();
    if (!clientName) { alert('Por favor escribe tu nombre para continuar.'); return; }
    document.getElementById('greetingStep2').textContent = `¡Hola, ${clientName}! 🌿 Cuéntame, ¿qué plan te interesa?`;
    currentStep = 1;
    showStep(1);
    if (selectedPlan) highlightPlan(selectedPlan);
  } else if (currentStep === 1) {
    if (!selectedPlan) { alert('Por favor elige un plan para continuar.'); return; }
    buildBrief(selectedPlan);
    currentStep = 2;
    showStep(2);
  } else if (currentStep === 2) {
    submitBrief();
  }
}

function prevStep() {
  if (currentStep > 0) {
    currentStep--;
    showStep(currentStep);
  }
}

/* ——— SELECCIÓN DE PLAN ——— */
function selectPlan(plan) {
  selectedPlan = plan;
  highlightPlan(plan);
}
function highlightPlan(plan) {
  document.querySelectorAll('.plan-option').forEach(p => p.classList.remove('selected'));
  const map = { esencial: 'planEsencial', estandar: 'planEstandar', premium: 'planPremium' };
  if (map[plan]) document.getElementById(map[plan]).classList.add('selected');
}

/* =============================================
   CONSTRUCCIÓN DE BRIEFS
============================================= */
function buildBrief(plan) {
  const container = document.getElementById('step2');
  container.innerHTML = '';
  const greeting = `<p class="form-greeting">¡Hola, ${clientName}! 🌿 Para comenzar a construir tu identidad visual necesito conocerte un poco más. Tómate tu tiempo y responde con honestidad — no hay respuestas incorrectas.</p>`;
  container.innerHTML = greeting;
  if (plan === 'esencial') renderBriefEsencial(container);
  else if (plan === 'estandar') renderBriefEstandar(container);
  else if (plan === 'premium') renderBriefPremium(container);
}

/* —— Helpers HTML —— */
function fieldText(id, label, placeholder='', required=false) {
  return `<div class="field-group">
    <label class="field-label${required?' required':''}" for="${id}">${label}</label>
    <input class="field-input" type="text" id="${id}" placeholder="${placeholder||'Tu respuesta...'}" />
  </div>`;
}
function fieldTextarea(id, label, placeholder='') {
  return `<div class="field-group">
    <label class="field-label" for="${id}">${label}</label>
    <textarea class="field-textarea" id="${id}" placeholder="${placeholder||'Tu respuesta...'}" rows="3"></textarea>
  </div>`;
}
function fieldDate(id, label) {
  return `<div class="field-group">
    <label class="field-label" for="${id}">${label}</label>
    <input class="field-input" type="date" id="${id}" />
  </div>`;
}
function fieldRadio(id, label, options, withOther=false) {
  let opts = options.map(o => `<label class="option-item">
    <input type="radio" name="${id}" value="${o}" /> ${o}
  </label>`).join('');
  if (withOther) opts += `<label class="option-item"><input type="radio" name="${id}" value="__otro__" /> Otro: <input type="text" class="field-input" id="${id}_otro" placeholder="Especifica..." style="margin-left:8px;width:auto;flex:1;padding:4px 10px;font-size:13px" /></label>`;
  return `<div class="field-group">
    <label class="field-label">${label}</label>
    <div class="options-group">${opts}</div>
  </div>`;
}
function fieldCheckbox(id, label, options, withOther=false, grid=false) {
  let opts = options.map(o => `<label class="option-item">
    <input type="checkbox" name="${id}" value="${o}" /> ${o}
  </label>`).join('');
  if (withOther) opts += `<label class="option-item"><input type="checkbox" name="${id}" value="__otro__" /> Otro: <input type="text" class="field-input" id="${id}_otro" placeholder="Especifica..." style="margin-left:8px;width:auto;flex:1;padding:4px 10px;font-size:13px" /></label>`;
  return `<div class="field-group">
    <label class="field-label">${label}</label>
    <div class="${grid?'options-grid':'options-group'}">${opts}</div>
  </div>`;
}
function sectionTitle(title) {
  return `<div class="brief-section-title">${title}</div>`;
}
function sectionStart(title) {
  return `<div class="brief-section">${sectionTitle(title)}`;
}
function sectionEnd() { return `</div>`; }

/* ——— BRIEF ESENCIAL ——— */
function renderBriefEsencial(container) {
  let html = '';
  html += fieldText('b_nombre_marca','1. ¿Cuál es el nombre de tu marca?','',true);
  html += fieldTextarea('b_que_hace','2. ¿A qué se dedica tu negocio?');
  html += fieldRadio('b_etapa','3. ¿En qué etapa está tu negocio?',['Apenas estoy comenzando','Ya llevo algunos meses operando','Llevo más de un año activo']);
  html += fieldCheckbox('b_publico','4. ¿A quién va dirigida tu marca?',['Mujeres jóvenes (18–30 años)','Mujeres adultas (30–50 años)','Hombres jóvenes (18–30 años)','Hombres adultos (30–50 años)','Público mixto'],true);
  html += fieldCheckbox('b_donde_cliente','5. ¿Dónde se mueve principalmente tu cliente ideal?',['Instagram','TikTok','Facebook','De forma presencial','Varios de los anteriores']);
  html += fieldRadio('b_identidad_actual','6. ¿Tienes alguna identidad visual actualmente?',['No, parto desde cero','Tengo algo provisional que quiero reemplazar','Tengo referencias pero nada definido']);
  html += fieldCheckbox('b_adjetivos','7. Elige 3 adjetivos que describan tu marca:',['Elegante','Minimalista','Cercana / Cálida','Atrevida','Natural / Orgánica','Divertida','Sofisticada','Fresca / Moderna'],true,true);
  html += fieldCheckbox('b_sentimiento','8. ¿Qué quieres que sienta alguien al ver tu marca?',['Confianza y profesionalismo','Calidez y cercanía','Exclusividad y lujo','Frescura y modernidad','Inspiración y creatividad'],true);
  html += fieldTextarea('b_referencias','9. ¿Tienes referencias visuales que te gusten?','Marcas, cuentas de Instagram, colores, imágenes de Pinterest...');
  html += fieldRadio('b_colores','10. ¿Tienes colores en mente para tu marca?',['No, lo dejo a tu criterio','Tengo una idea general pero no exactos'],true);
  html += fieldTextarea('b_colores_especifica','↳ Si tienes colores en mente, especifica aquí:');
  html += fieldRadio('b_no_colores','11. ¿Hay algún color que definitivamente NO quieres?',['No tengo restricciones'],true);
  html += fieldTextarea('b_no_colores_especifica','↳ Si hay colores que no quieres, menciónalos:');
  html += fieldRadio('b_estetica','12. ¿Qué tipo de estética prefieres?',['Minimalista y limpia','Colorida y llamativa','Natural y orgánica','Oscura y sofisticada','Clara y delicada','No sé, confío en tu criterio']);
  html += fieldRadio('b_logo','13. ¿Qué tipo de logo prefieres?',['Solo texto (logotipo)','Ícono + texto','Solo inicial o monograma','Solo símbolo / ícono','No tengo preferencia']);
  html += fieldCheckbox('b_uso_logo','14. ¿Dónde usarás principalmente tu logo?',['Redes sociales','Etiquetas o packaging','Ropa o bordado','Impresiones / papelería','Todos los anteriores'],true);
  html += fieldDate('b_fecha','15. ¿Cuál es tu fecha límite ideal de entrega?');
  html += fieldRadio('b_anticipo','16. ¿Tienes disponible el 50% de anticipo para iniciar?',['Sí, estoy lista/listo','Necesito coordinar fechas de pago']);
  container.innerHTML += html;
}

/* ——— BRIEF ESTÁNDAR ——— */
function renderBriefEstandar(container) {
  let html = '';
  html += sectionStart('Sobre tu negocio');
  html += fieldText('b_nombre_marca','1. ¿Cuál es el nombre de tu marca?','',true);
  html += fieldTextarea('b_que_hace','2. ¿A qué se dedica tu negocio? Descríbelo con tus propias palabras.');
  html += fieldTextarea('b_problema','3. ¿Qué problema resuelve tu producto o servicio?');
  html += fieldRadio('b_etapa','4. ¿En qué etapa está tu negocio?',['Apenas estoy comenzando','Ya llevo algunos meses operando','Llevo más de un año activo','Estoy relanzando o renovando mi marca']);
  html += fieldRadio('b_identidad_actual','5. ¿Tienes alguna identidad visual actualmente?',['No, parto desde cero','Tengo algo provisional que quiero reemplazar','Tengo una identidad pero necesita evolucionar']);
  html += sectionEnd();
  html += sectionStart('Sobre tu público');
  html += fieldCheckbox('b_publico','6. ¿A quién va dirigida tu marca?',['Mujeres jóvenes (18–30 años)','Mujeres adultas (30–50 años)','Hombres jóvenes (18–30 años)','Hombres adultos (30–50 años)','Público mixto'],true);
  html += fieldTextarea('b_cliente_ideal','7. ¿Cómo describirías a tu cliente ideal?','Estilo de vida, intereses, qué valora, cómo toma decisiones de compra...');
  html += fieldCheckbox('b_donde_cliente','8. ¿Dónde se mueve principalmente tu cliente ideal?',['Instagram','TikTok','Facebook','LinkedIn','De forma presencial','Varios de los anteriores']);
  html += sectionEnd();
  html += sectionStart('Sobre tu propuesta de valor');
  html += fieldTextarea('b_diferencia','9. ¿Qué te diferencia de tu competencia?');
  html += fieldTextarea('b_competencia','10. ¿Puedes nombrar 2 o 3 marcas de tu competencia directa?');
  html += fieldTextarea('b_no_replicar','11. ¿Qué tienen ellas que tú no quieres replicar?');
  html += fieldTextarea('b_frase','12. Completa esta frase: "Mi marca es la única que..."');
  html += sectionEnd();
  html += sectionStart('Sobre la personalidad de marca');
  html += fieldCheckbox('b_adjetivos','13. Elige 3 adjetivos que describan tu marca:',['Elegante','Minimalista','Cercana / Cálida','Atrevida','Natural / Orgánica','Divertida','Sofisticada','Fresca / Moderna','Exclusiva','Confiable'],true,true);
  html += fieldCheckbox('b_sentimiento','14. ¿Qué quieres que sienta alguien al ver tu marca?',['Confianza y profesionalismo','Calidez y cercanía','Exclusividad y lujo','Frescura y modernidad','Inspiración y creatividad','Que es exactamente para mí'],true);
  html += fieldTextarea('b_persona','15. Si tu marca fuera una persona, ¿cómo sería?','Edad, personalidad, cómo habla, cómo se viste...');
  html += sectionEnd();
  html += sectionStart('Sobre la comunicación');
  html += fieldRadio('b_tono','16. ¿Cómo habla tu marca con sus clientes?',['Formal y profesional','Cercano y conversacional','Inspirador y motivador','Divertido y desenfadado','Aún no tengo un tono definido']);
  html += fieldRadio('b_slogan','17. ¿Tienes algún slogan o tagline en mente?',['No, me gustaría que lo desarrolles','Tengo ideas pero nada definido'],true);
  html += fieldTextarea('b_slogan_especifica','↳ Si tienes slogan o ideas, escríbelas aquí:');
  html += sectionEnd();
  html += sectionStart('Sobre la estética');
  html += fieldTextarea('b_referencias','18. ¿Tienes referencias visuales que te gusten?','Marcas, cuentas de Instagram, tableros de Pinterest...');
  html += fieldRadio('b_colores','19. ¿Tienes colores en mente para tu marca?',['No, lo dejo a tu criterio','Tengo una idea general'],true);
  html += fieldTextarea('b_colores_especifica','↳ Si tienes colores en mente, especifica aquí:');
  html += fieldRadio('b_no_colores','20. ¿Hay algún color que definitivamente NO quieres?',['No tengo restricciones'],true);
  html += fieldTextarea('b_no_colores_especifica','↳ Si hay colores que no quieres:');
  html += fieldRadio('b_estetica','21. ¿Qué tipo de estética prefieres?',['Minimalista y limpia','Colorida y llamativa','Natural y orgánica','Oscura y sofisticada','Clara y delicada','No sé, confío en tu criterio']);
  html += fieldRadio('b_logo','22. ¿Qué tipo de logo prefieres?',['Solo texto (logotipo)','Ícono + texto','Solo inicial o monograma','Solo símbolo / ícono','No tengo preferencia']);
  html += fieldCheckbox('b_uso_logo','23. ¿Dónde usarás principalmente tu logo y piezas gráficas?',['Redes sociales','Etiquetas o packaging','Ropa o bordado','Impresiones / papelería','Todos los anteriores'],true);
  html += sectionEnd();
  html += sectionStart('Sobre las piezas gráficas');
  html += fieldText('b_pieza1','24a. Pieza gráfica urgente #1:');
  html += fieldText('b_pieza2','24b. Pieza gráfica urgente #2:');
  html += fieldText('b_pieza3','24c. Pieza gráfica urgente #3:');
  html += sectionEnd();
  html += sectionStart('Datos prácticos');
  html += fieldDate('b_fecha','25. ¿Cuál es tu fecha límite ideal de entrega?');
  html += fieldRadio('b_anticipo','26. ¿Tienes disponible el 50% de anticipo para iniciar?',['Sí, estoy lista/listo','Necesito coordinar fechas de pago']);
  html += sectionEnd();
  container.innerHTML += html;
}

/* ——— BRIEF PREMIUM ——— */
function renderBriefPremium(container) {
  let html = '';
  html += sectionStart('Sobre tu negocio');
  html += fieldText('b_nombre_marca','1. ¿Cuál es el nombre de tu marca?','',true);
  html += fieldTextarea('b_que_hace','2. ¿A qué se dedica tu negocio?');
  html += fieldTextarea('b_problema','3. ¿Qué problema concreto resuelve tu producto o servicio?');
  html += fieldRadio('b_etapa','4. ¿En qué etapa está tu negocio?',['Apenas estoy comenzando','Ya llevo algunos meses operando','Llevo más de un año activo','Estoy relanzando o renovando mi marca','Tengo un negocio consolidado que quiere escalar']);
  html += fieldRadio('b_identidad_actual','5. ¿Tienes alguna identidad visual actualmente?',['No, parto desde cero','Tengo algo provisional que quiero reemplazar','Tengo una identidad pero necesita evolucionar profundamente']);
  html += sectionEnd();
  html += sectionStart('Propósito y esencia');
  html += fieldTextarea('b_proposito','6. ¿Por qué existe tu marca? ¿Qué la mueve más allá de generar dinero?');
  html += fieldTextarea('b_desaparece','7. ¿Qué pasaría si tu marca desapareciera? ¿Qué le faltaría al mundo o a tu comunidad?');
  html += fieldTextarea('b_existe_para','8a. "Mi marca existe para..."');
  html += fieldTextarea('b_apasiona','8b. "Lo que más me apasiona de lo que hago es..."');
  html += fieldTextarea('b_5anios','8c. "En 5 años, quiero que mi marca sea reconocida por..."');
  html += sectionEnd();
  html += sectionStart('Misión, visión y valores');
  html += fieldRadio('b_tiene_mision','9. ¿Tienes definida tu misión?',['No, necesito desarrollarla'],true);
  html += fieldTextarea('b_mision','↳ Si tienes misión, escríbela aquí:');
  html += fieldRadio('b_tiene_vision','10. ¿Tienes definida tu visión?',['No, necesito desarrollarla'],true);
  html += fieldTextarea('b_vision','↳ Si tienes visión, escríbela aquí:');
  html += fieldTextarea('b_valores','11. ¿Cuáles son los valores que guían tu negocio?','Ej: autenticidad, sostenibilidad, calidad, inclusión, innovación...');
  html += fieldTextarea('b_jamas','12. ¿Hay algo que tu marca jamás haría o en lo que jamás cedería?');
  html += sectionEnd();
  html += sectionStart('Sobre tu público');
  html += fieldCheckbox('b_publico','13. ¿A quién va dirigida tu marca?',['Mujeres jóvenes (18–30 años)','Mujeres adultas (30–50 años)','Hombres jóvenes (18–30 años)','Hombres adultos (30–50 años)','Público mixto'],true);
  html += fieldTextarea('b_cliente_ideal','14. Describe a tu cliente ideal en detalle:','Edad, ocupación, estilo de vida, qué consume, qué le preocupa, qué desea...');
  html += fieldTextarea('b_cliente_antes','15. ¿Qué siente tu cliente ideal antes de encontrarte?','Frustración, inseguridad, confusión, falta de tiempo...');
  html += fieldTextarea('b_cliente_despues','16. ¿Cómo quieres que se sienta después de trabajar contigo?');
  html += fieldCheckbox('b_donde_cliente','17. ¿Dónde se mueve principalmente tu cliente ideal?',['Instagram','TikTok','Facebook','LinkedIn','De forma presencial','Varios de los anteriores']);
  html += sectionEnd();
  html += sectionStart('Posicionamiento y competencia');
  html += fieldTextarea('b_diferencia','18. ¿Qué te diferencia de tu competencia?');
  html += fieldTextarea('b_competencia','19. ¿Puedes nombrar 2 o 3 marcas de tu competencia directa?');
  html += fieldTextarea('b_no_replicar','20. ¿Qué tienen ellas que tú no quieres replicar?');
  html += fieldRadio('b_posicion','21. ¿En qué rango de precio o percepción quieres posicionarte?',['Accesible / para todos','Precio justo / calidad-precio','Premium / diferenciado','Lujo / exclusivo']);
  html += fieldTextarea('b_frase','22. "Mi marca es la única que..."');
  html += sectionEnd();
  html += sectionStart('Personalidad y tono de marca');
  html += fieldCheckbox('b_adjetivos','23. Elige 3 adjetivos que describan tu marca:',['Elegante','Minimalista','Cercana / Cálida','Atrevida','Natural / Orgánica','Divertida','Sofisticada','Fresca / Moderna','Exclusiva','Confiable','Empoderada'],true,true);
  html += fieldTextarea('b_persona','24. Si tu marca fuera una persona, ¿cómo sería?','Edad, personalidad, cómo habla, cómo se viste, a dónde va...');
  html += fieldRadio('b_tono','25. ¿Cómo habla tu marca con sus clientes?',['Formal y profesional','Cercano y conversacional','Inspirador y motivador','Divertido y desenfadado','Empoderador y directo','Aún no tengo un tono definido']);
  html += fieldTextarea('b_palabras_si','26. ¿Qué palabras o frases SÍ quieres que representen tu comunicación?');
  html += fieldTextarea('b_palabras_no','27. ¿Qué palabras o frases NO quieres que se asocien a tu marca?');
  html += fieldRadio('b_slogan','28. ¿Tienes algún slogan o tagline en mente?',['No, me gustaría que lo desarrolles','Tengo ideas pero nada definido'],true);
  html += fieldTextarea('b_slogan_especifica','↳ Si tienes slogan o ideas, escríbelas aquí:');
  html += sectionEnd();
  html += sectionStart('Sobre la estética');
  html += fieldTextarea('b_referencias','29. ¿Tienes referencias visuales que te gusten?','Marcas, cuentas de Instagram, tableros de Pinterest...');
  html += fieldRadio('b_colores','30. ¿Tienes colores en mente para tu marca?',['No, lo dejo a tu criterio','Tengo una idea general'],true);
  html += fieldTextarea('b_colores_especifica','↳ Si tienes colores en mente, especifica aquí:');
  html += fieldRadio('b_no_colores','31. ¿Hay algún color que definitivamente NO quieres?',['No tengo restricciones'],true);
  html += fieldTextarea('b_no_colores_especifica','↳ Si hay colores que no quieres:');
  html += fieldRadio('b_estetica','32. ¿Qué tipo de estética prefieres?',['Minimalista y limpia','Colorida y llamativa','Natural y orgánica','Oscura y sofisticada','Clara y delicada','No sé, confío en tu criterio']);
  html += fieldRadio('b_logo','33. ¿Qué tipo de logo prefieres?',['Solo texto (logotipo)','Ícono + texto','Solo inicial o monograma','Solo símbolo / ícono','No tengo preferencia']);
  html += fieldCheckbox('b_uso_logo','34. ¿Dónde usarás principalmente tu marca?',['Redes sociales','Etiquetas o packaging','Ropa o bordado','Impresiones / papelería','Sitio web','Todos los anteriores'],true);
  html += sectionEnd();
  html += sectionStart('Sobre las piezas y papelería');
  html += fieldText('b_pieza1','35a. Pieza gráfica urgente #1:');
  html += fieldText('b_pieza2','35b. Pieza gráfica urgente #2:');
  html += fieldText('b_pieza3','35c. Pieza gráfica urgente #3:');
  html += fieldCheckbox('b_papeleria','36. ¿Qué papelería corporativa necesitas?',['Tarjeta de presentación','Hoja membretada','Mockup de mug','Todas las anteriores']);
  html += sectionEnd();
  html += sectionStart('Datos prácticos');
  html += fieldDate('b_fecha','37. ¿Cuál es tu fecha límite ideal de entrega?');
  html += fieldRadio('b_anticipo','38. ¿Tienes disponible el 50% de anticipo para iniciar?',['Sí, estoy lista/listo','Necesito coordinar fechas de pago']);
  html += sectionEnd();
  container.innerHTML += html;
}

/* =============================================
   RECOPILAR DATOS DEL BRIEF
============================================= */
function collectBriefData() {
  const data = {};
  document.querySelectorAll('#step2 input[type="text"], #step2 input[type="date"], #step2 textarea').forEach(el => {
    if (el.id) data[el.id] = el.value.trim();
  });
  document.querySelectorAll('#step2 input[type="radio"]:checked').forEach(el => {
    const name = el.name;
    if (el.value === '__otro__') {
      const otroField = document.getElementById(name + '_otro');
      data[name] = 'Otro: ' + (otroField ? otroField.value.trim() : '');
    } else {
      data[name] = el.value;
    }
  });
  const cbNames = new Set();
  document.querySelectorAll('#step2 input[type="checkbox"]').forEach(el => cbNames.add(el.name));
  cbNames.forEach(name => {
    const checked = document.querySelectorAll(`#step2 input[type="checkbox"][name="${name}"]:checked`);
    const vals = Array.from(checked).map(el => {
      if (el.value === '__otro__') {
        const ot = document.getElementById(name + '_otro');
        return 'Otro: ' + (ot ? ot.value.trim() : '');
      }
      return el.value;
    });
    if (vals.length > 0) data[name] = vals.join(', ');
  });
  return data;
}

/* =============================================
   SANITIZAR TEXTO PARA jsPDF
============================================= */
function sanitizeText(str) {
  if (!str) return '';
  return str
    .replace(/á/g, 'a').replace(/Á/g, 'A')
    .replace(/é/g, 'e').replace(/É/g, 'E')
    .replace(/í/g, 'i').replace(/Í/g, 'I')
    .replace(/ó/g, 'o').replace(/Ó/g, 'O')
    .replace(/ú/g, 'u').replace(/Ú/g, 'U')
    .replace(/ü/g, 'u').replace(/Ü/g, 'U')
    .replace(/ñ/g, 'n').replace(/Ñ/g, 'N')
    .replace(/¿/g, '').replace(/¡/g, '')
    .replace(/«/g, '"').replace(/»/g, '"')
    .replace(/\u2014/g, '-')
    .replace(/\u2013/g, '-')
    .replace(/\u2018/g, "'")
    .replace(/\u2019/g, "'")
    .replace(/\u201C/g, '"')
    .replace(/\u201D/g, '"')
    .replace(/[^\x00-\x7F]/g, '?');
}

/* =============================================
   GENERAR PDF CON jsPDF
============================================= */
function generatePDF(data) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const pageH = 297;
  const margin = 18;
  const contentW = pageW - margin * 2;
  let y = 20;

  const burgundy   = [74, 8, 17];
  const blueGray   = [61, 81, 102];
  const textColor  = [26, 26, 26];
  const mutedColor = [107, 107, 107];
  const bgLight    = [249, 240, 241];

  const planLabel = { esencial: 'Plan Esencial', estandar: 'Plan Estandar', premium: 'Plan Premium' }[selectedPlan] || '';
  const clientNameSafe = sanitizeText(clientName);

  /* — Header — */
  doc.setFillColor(...burgundy);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20); doc.setFont('helvetica', 'bold');
  doc.text('Kioku', margin, 14);
  doc.setFontSize(9); doc.setFont('helvetica', 'italic');
  doc.text('de idea a identidad', margin, 21);
  doc.setFontSize(11); doc.setFont('helvetica', 'bold');
  doc.text('Brief — ' + planLabel, pageW - margin, 14, { align: 'right' });
  doc.setFontSize(9); doc.setFont('helvetica', 'normal');
  doc.text(new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }), pageW - margin, 21, { align: 'right' });
  y = 38;

  /* — Saludo — */
  doc.setTextColor(...burgundy);
  doc.setFontSize(14); doc.setFont('helvetica', 'bold');
  doc.text('Hola, ' + clientNameSafe + '!', margin, y);
  y += 8;
  doc.setTextColor(...mutedColor);
  doc.setFontSize(9); doc.setFont('helvetica', 'italic');
  doc.text('A continuacion el resumen de tu brief completo.', margin, y);
  y += 12;

  /* — Helpers internos — */
  function checkPage(neededSpace) {
    neededSpace = neededSpace || 30;
    if (y > pageH - neededSpace) {
      doc.addPage();
      doc.setFillColor(...burgundy);
      doc.rect(0, 0, pageW, 10, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(7); doc.setFont('helvetica', 'normal');
      doc.text('Kioku — Brief ' + planLabel + ' — ' + clientNameSafe, margin, 7);
      y = 18;
    }
  }

  function addQA(question, answer) {
    if (!answer || answer.trim() === '') return;
    const q = sanitizeText(question);
    const a = sanitizeText(answer);
    checkPage(30);

    doc.setFillColor(...bgLight);
    const qLines = doc.splitTextToSize(q, contentW - 6);
    const qBoxH = 5 + (qLines.length - 1) * 4 + 2;
    doc.roundedRect(margin, y - 3, contentW, qBoxH, 1, 1, 'F');
    doc.setTextColor(...blueGray);
    doc.setFontSize(8); doc.setFont('helvetica', 'bold');
    doc.text(qLines, margin + 3, y + 2);
    y += qBoxH;

    doc.setTextColor(...textColor);
    doc.setFontSize(10); doc.setFont('helvetica', 'normal');
    const aLines = doc.splitTextToSize('-> ' + a, contentW - 6);
    aLines.forEach(function(line) {
      checkPage(16);
      doc.text(line, margin + 3, y + 2);
      y += 6;
    });
    y += 4;
  }

  function addSection(title) {
    checkPage(40);
    y += 4;
    doc.setFillColor(...blueGray);
    doc.rect(margin, y, contentW, 0.5, 'F');
    y += 5;
    doc.setTextColor(...blueGray);
    doc.setFontSize(9); doc.setFont('helvetica', 'bold');
    doc.text(sanitizeText(title).toUpperCase(), margin, y);
    y += 8;
  }

  /* — Mapa de preguntas — */
  const qMap = {
    b_nombre_marca:          'Cual es el nombre de tu marca?',
    b_que_hace:              'A que se dedica tu negocio?',
    b_problema:              'Que problema resuelve tu producto o servicio?',
    b_etapa:                 'En que etapa esta tu negocio?',
    b_identidad_actual:      'Tienes alguna identidad visual actualmente?',
    b_publico:               'A quien va dirigida tu marca?',
    b_cliente_ideal:         'Como describirias a tu cliente ideal?',
    b_donde_cliente:         'Donde se mueve principalmente tu cliente ideal?',
    b_proposito:             'Por que existe tu marca?',
    b_desaparece:            'Que pasaria si tu marca desapareciera?',
    b_existe_para:           '"Mi marca existe para..."',
    b_apasiona:              '"Lo que mas me apasiona es..."',
    b_5anios:                '"En 5 anos, quiero que mi marca sea reconocida por..."',
    b_tiene_mision:          'Tienes definida tu mision?',
    b_mision:                'Tu mision:',
    b_tiene_vision:          'Tienes definida tu vision?',
    b_vision:                'Tu vision:',
    b_valores:               'Cuales son los valores que guian tu negocio?',
    b_jamas:                 'Hay algo que tu marca jamas haria?',
    b_cliente_antes:         'Que siente tu cliente antes de encontrarte?',
    b_cliente_despues:       'Como quieres que se sienta despues?',
    b_diferencia:            'Que te diferencia de tu competencia?',
    b_competencia:           'Competidores directos:',
    b_no_replicar:           'Que de ellas no quieres replicar?',
    b_posicion:              'Donde quieres posicionarte en precio?',
    b_frase:                 '"Mi marca es la unica que..."',
    b_adjetivos:             '3 adjetivos que describen tu marca:',
    b_sentimiento:           'Que quieres que sienta alguien al ver tu marca?',
    b_persona:               'Si tu marca fuera una persona, como seria?',
    b_tono:                  'Como habla tu marca con sus clientes?',
    b_palabras_si:           'Palabras que SI quieres en tu comunicacion:',
    b_palabras_no:           'Palabras que NO quieres asociar a tu marca:',
    b_slogan:                'Tienes slogan o tagline en mente?',
    b_slogan_especifica:     'Slogan o ideas:',
    b_referencias:           'Referencias visuales:',
    b_colores:               'Tienes colores en mente?',
    b_colores_especifica:    'Colores en mente:',
    b_no_colores:            'Hay colores que NO quieres?',
    b_no_colores_especifica: 'Colores que no quieres:',
    b_estetica:              'Que tipo de estetica prefieres?',
    b_logo:                  'Que tipo de logo prefieres?',
    b_uso_logo:              'Donde usaras principalmente tu logo?',
    b_pieza1:                'Pieza grafica urgente #1:',
    b_pieza2:                'Pieza grafica urgente #2:',
    b_pieza3:                'Pieza grafica urgente #3:',
    b_papeleria:             'Que papeleria corporativa necesitas?',
    b_fecha:                 'Fecha limite ideal de entrega:',
    b_anticipo:              'Tienes disponible el 50% de anticipo?',
  };

  /* — Contenido por plan — */
  if (selectedPlan === 'esencial') {
    var keys = [
      'b_nombre_marca','b_que_hace','b_etapa','b_publico','b_donde_cliente',
      'b_identidad_actual','b_adjetivos','b_sentimiento','b_referencias',
      'b_colores','b_colores_especifica','b_no_colores','b_no_colores_especifica',
      'b_estetica','b_logo','b_uso_logo','b_fecha','b_anticipo'
    ];
    keys.forEach(function(k) { addQA(qMap[k], data[k]); });

  } else if (selectedPlan === 'estandar') {
    addSection('Sobre tu negocio');
    ['b_nombre_marca','b_que_hace','b_problema','b_etapa','b_identidad_actual'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Sobre tu publico');
    ['b_publico','b_cliente_ideal','b_donde_cliente'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Propuesta de valor');
    ['b_diferencia','b_competencia','b_no_replicar','b_frase'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Personalidad de marca');
    ['b_adjetivos','b_sentimiento','b_persona'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Comunicacion');
    ['b_tono','b_slogan','b_slogan_especifica'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Estetica');
    ['b_referencias','b_colores','b_colores_especifica','b_no_colores','b_no_colores_especifica','b_estetica','b_logo','b_uso_logo'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Piezas graficas');
    ['b_pieza1','b_pieza2','b_pieza3'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Datos practicos');
    ['b_fecha','b_anticipo'].forEach(function(k) { addQA(qMap[k], data[k]); });

  } else if (selectedPlan === 'premium') {
    addSection('Sobre tu negocio');
    ['b_nombre_marca','b_que_hace','b_problema','b_etapa','b_identidad_actual'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Proposito y esencia');
    ['b_proposito','b_desaparece','b_existe_para','b_apasiona','b_5anios'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Mision, vision y valores');
    ['b_tiene_mision','b_mision','b_tiene_vision','b_vision','b_valores','b_jamas'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Sobre tu publico');
    ['b_publico','b_cliente_ideal','b_cliente_antes','b_cliente_despues','b_donde_cliente'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Posicionamiento y competencia');
    ['b_diferencia','b_competencia','b_no_replicar','b_posicion','b_frase'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Personalidad y tono');
    ['b_adjetivos','b_persona','b_tono','b_palabras_si','b_palabras_no','b_slogan','b_slogan_especifica'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Estetica');
    ['b_referencias','b_colores','b_colores_especifica','b_no_colores','b_no_colores_especifica','b_estetica','b_logo','b_uso_logo'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Piezas y papeleria');
    ['b_pieza1','b_pieza2','b_pieza3','b_papeleria'].forEach(function(k) { addQA(qMap[k], data[k]); });
    addSection('Datos practicos');
    ['b_fecha','b_anticipo'].forEach(function(k) { addQA(qMap[k], data[k]); });
  }

  /* — Footer en cada página — */
  const total = doc.getNumberOfPages();
  for (let p = 1; p <= total; p++) {
    doc.setPage(p);
    doc.setFillColor(245, 240, 240);
    doc.rect(0, pageH - 10, pageW, 10, 'F');
    doc.setTextColor(...mutedColor);
    doc.setFontSize(7); doc.setFont('helvetica', 'normal');
    doc.text('Kioku — de idea a identidad', margin, pageH - 3.5);
    doc.text('Pagina ' + p + ' de ' + total, pageW - margin, pageH - 3.5, { align: 'right' });
  }

  return doc;
}

/* =============================================
   ENVIAR: GENERAR PDF + ABRIR WHATSAPP
============================================= */
function submitBrief() {
  const nombreMarca = document.getElementById('b_nombre_marca');
  if (nombreMarca && !nombreMarca.value.trim()) {
    alert('Por favor ingresa al menos el nombre de tu marca antes de enviar.');
    nombreMarca.focus();
    return;
  }

  const data = collectBriefData();

  let doc;
  try {
    doc = generatePDF(data);
  } catch (err) {
    console.error('Error generando PDF:', err);
    alert('Hubo un problema generando el PDF. Por favor intenta de nuevo.');
    return;
  }

  const planLabel = { esencial: 'Esencial', estandar: 'Estandar', premium: 'Premium' }[selectedPlan] || '';
  const fileName = 'Brief_Kioku_' + planLabel + '_' + clientName.replace(/\s+/g, '_') + '.pdf';
  doc.save(fileName);

  const phone = '5358679357';
  const message = encodeURIComponent(
    '¡Hola! Soy ' + clientName + ' y acabo de completar mi brief para el *Plan ' + planLabel + '* de Kioku. Te adjunto el PDF descargado. ¡Quedo a la espera! 🌿'
  );
  setTimeout(function() {
    window.open('https://wa.me/' + phone + '?text=' + message, '_blank');
  }, 800);

  document.getElementById('formContent').style.display = 'none';
  document.getElementById('successScreen').classList.add('active');
}