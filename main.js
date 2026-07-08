/* -------------------------------------------------------------
   PAREJAOS - LÓGICA DE CONTROL COMPLETA (ACTUALIZADA FASE 3)
   Fase 1 (Termómetro + Pausa) & Fase 2 (Workflow 1 con Emociones)
   & Fase 3 (Registro de Resultados, Pausa al Tensarse y Nuestro Diario)
   Incluye almacenamiento local, personalización y menú lateral de secciones.
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  
  // Registrar Service Worker para soporte Offline (PWA)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('Service Worker registrado con éxito:', reg.scope))
      .catch(err => console.error('Error al registrar el Service Worker:', err));
  }

  // ==========================================
  // 1. ESTADO GLOBAL DE LA APLICACIÓN
  // ==========================================
  
  const state = {
    // Hechos
    hechos: [],
    defaultHechos: [
      "No me ha saludado",
      "No ha mostrado cariño",
      "Me ha contestado seco",
      "Ha cambiado un plan",
      "Ha hecho un comentario que me ha dolido"
    ],
    // Interpretaciones (Mental)
    interpretaciones: [],
    defaultInterpretaciones: [
      "Está pasando de mí",
      "Está enfadado/a",
      "No le importo",
      "No me está teniendo en cuenta",
      "No sé qué pensar"
    ],
    // Emociones (Corporal)
    emociones: [],
    defaultEmociones: [
      "Triste",
      "Inseguro/a",
      "Enfadado/a",
      "Frustrado/a",
      "Distante"
    ],
    // Registro del workflow actual
    currentWorkflow: {
      hecho: "",
      interpretacion: "",
      emocion: "",
      seguro: "",
      objetivo: ""
    },
    // Temporizador de pausa
    TOTAL_PAUSE_TIME: 20 * 60, // 20 minutos
    pauseTimeRemaining: 0,
    pauseInterval: null,
    RING_CIRCUMFERENCE: 534
  };

  // Inicializar almacenamiento local
  initLocalStorage();

  // ==========================================
  // 2. SELECTORES DE ELEMENTOS DOM
  // ==========================================
  
  // Contenedores de pantallas
  const screens = {
    status: document.getElementById('screen-status'),
    pause: document.getElementById('screen-pause'),
    w1s1: document.getElementById('screen-w1-s1'),
    w1s2: document.getElementById('screen-w1-s2'),
    w1s2_5: document.getElementById('screen-w1-s2-5'),
    w1s3: document.getElementById('screen-w1-s3'),
    w1s4: document.getElementById('screen-w1-s4'),
    w1s5: document.getElementById('screen-w1-s5'),
    w1prep: document.getElementById('screen-w1-prep'),
    w1outcome: document.getElementById('screen-w1-outcome'),
    w1agreement: document.getElementById('screen-w1-agreement-form')
  };

  // Menú lateral
  const sideMenu = document.getElementById('side-menu');
  const btnMenuToggle = document.getElementById('btn-menu-toggle');
  const btnCloseMenu = document.getElementById('btn-close-menu');
  const menuOverlay = document.getElementById('menu-overlay');
  const savedSituationsList = document.getElementById('saved-situations-list');
  const diaryEntriesList = document.getElementById('diary-entries-list'); // Nueva lista del diario

  // Pantalla de Inicio / Termómetro
  const btnAnnoyed = document.getElementById('btn-annoyed');
  const btnTense = document.getElementById('btn-tense');
  const btnArguing = document.getElementById('btn-arguing');
  const btnPauseTrigger = document.getElementById('btn-pause-trigger');

  // Pantalla de Pausa
  const btnCancelPause = document.getElementById('btn-cancel-pause');
  const timeDisplay = document.getElementById('time-display');
  const progressRing = document.getElementById('progress-ring');
  const messageQuote = document.querySelector('.message-quote');

  // Workflow 1 - Pantalla 1 (Hechos)
  const w1s1OptionsList = document.getElementById('w1-s1-options-list');
  const w1s1CustomWrapper = document.getElementById('w1-s1-custom-wrapper');
  const w1s1CustomInput = document.getElementById('w1-s1-custom-input');
  const w1s1BtnAddCustom = document.getElementById('w1-s1-btn-add-custom');
  const w1s1BtnEdit = document.getElementById('w1-s1-btn-edit');
  const w1s1BtnNext = document.getElementById('w1-s1-btn-next');
  const w1s1BtnBack = document.getElementById('w1-s1-btn-back');

  // Workflow 1 - Pantalla 2 (Interpretaciones)
  const w1s2OptionsList = document.getElementById('w1-s2-options-list');
  const w1s2CustomWrapper = document.getElementById('w1-s2-custom-wrapper');
  const w1s2CustomInput = document.getElementById('w1-s2-custom-input');
  const w1s2BtnAddCustom = document.getElementById('w1-s2-btn-add-custom');
  const w1s2BtnEdit = document.getElementById('w1-s2-btn-edit');
  const w1s2BtnNext = document.getElementById('w1-s2-btn-next');
  const w1s2BtnBack = document.getElementById('w1-s2-btn-back');

  // Workflow 1 - Pantalla 2.5 (Emociones)
  const w1s2_5OptionsList = document.getElementById('w1-s2-5-options-list');
  const w1s2_5CustomWrapper = document.getElementById('w1-s2-5-custom-wrapper');
  const w1s2_5CustomInput = document.getElementById('w1-s2-5-custom-input');
  const w1s2_5BtnAddCustom = document.getElementById('w1-s2-5-btn-add-custom');
  const w1s2_5BtnEdit = document.getElementById('w1-s2-5-btn-edit');
  const w1s2_5BtnNext = document.getElementById('w1-s2-5-btn-next');
  const w1s2_5BtnBack = document.getElementById('w1-s2-5-btn-back');

  // Workflow 1 - Pantalla 3 (Validación)
  const w1s3BtnBack = document.getElementById('w1-s3-btn-back');
  const w1s3MirrorText = document.getElementById('w1-s3-mirror-text');
  const w1s3ValidationBox = document.getElementById('w1-s3-validation-box');
  const w1s3ValidationText = document.getElementById('w1-s3-validation-text');
  const w1s3BtnNext = document.getElementById('w1-s3-btn-next');
  const w1s3Choices = document.querySelectorAll('#screen-w1-s3 .choice-btn');

  // Workflow 1 - Pantalla 4 (Objetivos)
  const w1s4BtnBack = document.getElementById('w1-s4-btn-back');
  const w1s4OptionsList = document.getElementById('w1-s4-options-list');
  const w1s4CustomWrapper = document.getElementById('w1-s4-custom-wrapper');
  const w1s4CustomInput = document.getElementById('w1-s4-custom-input');
  const w1s4BtnAddCustom = document.getElementById('w1-s4-btn-add-custom');
  const w1s4BtnNext = document.getElementById('w1-s4-btn-next');
  const w1s4OtherTrigger = document.getElementById('w1-s4-other-trigger');

  // Workflow 1 - Pantalla 5 (Decisión)
  const w1s5BtnBack = document.getElementById('w1-s5-btn-back');
  const w1s5BtnYes = document.getElementById('w1-s5-btn-yes');
  const w1s5BtnLater = document.getElementById('w1-s5-btn-later');
  const w1s5BtnNo = document.getElementById('w1-s5-btn-no');

  // Workflow 1 - Pantalla Final (Preparar)
  const w1prepCardText = document.getElementById('w1-prep-card-text');
  const w1prepBtnCopy = document.getElementById('w1-prep-btn-copy');
  const w1prepCopyAlert = document.getElementById('w1-prep-copy-alert');
  const w1prepBtnTalked = document.getElementById('w1-prep-btn-talked'); // "Ya hemos hablado"

  // Workflow 1 - Pantalla Resultado: ¿Cómo ha ido?
  const w1outcomeBtnBack = document.getElementById('w1-outcome-btn-back');
  const btnOutcomeAgreement = document.getElementById('btn-outcome-agreement');
  const btnOutcomeTense = document.getElementById('btn-outcome-tense');

  // Workflow 1 - Pantalla Formulario de Acuerdo
  const w1agreementBtnBack = document.getElementById('w1-agreement-btn-back');
  const w1agreementSummaryText = document.getElementById('w1-agreement-summary-text');
  const w1agreementInput = document.getElementById('w1-agreement-input');
  const btnSaveAgreement = document.getElementById('btn-save-agreement');


  // ==========================================
  // 3. FUNCIONES DE INICIALIZACIÓN
  // ==========================================
  
  function initLocalStorage() {
    // Hechos
    const storedHechos = localStorage.getItem('parejaos_hechos');
    if (!storedHechos) {
      localStorage.setItem('parejaos_hechos', JSON.stringify(state.defaultHechos));
      state.hechos = [...state.defaultHechos];
    } else {
      state.hechos = JSON.parse(storedHechos);
    }

    // Interpretaciones
    const storedInterpretaciones = localStorage.getItem('parejaos_interpretaciones');
    if (!storedInterpretaciones) {
      localStorage.setItem('parejaos_interpretaciones', JSON.stringify(state.defaultInterpretaciones));
      state.interpretaciones = [...state.defaultInterpretaciones];
    } else {
      state.interpretaciones = JSON.parse(storedInterpretaciones);
    }

    // Emociones
    const storedEmociones = localStorage.getItem('parejaos_emociones');
    if (!storedEmociones) {
      localStorage.setItem('parejaos_emociones', JSON.stringify(state.defaultEmociones));
      state.emociones = [...state.defaultEmociones];
    } else {
      state.emociones = JSON.parse(storedEmociones);
    }
  }

  // ==========================================
  // 4. FUNCIONES DE NAVEGACIÓN Y VISTAS
  // ==========================================
  
  function transitionTo(targetScreenId) {
    Object.values(screens).forEach(screen => {
      screen.classList.add('hidden');
    });
    const target = document.getElementById(targetScreenId);
    if (target) {
      target.classList.remove('hidden');
      target.scrollTop = 0;
    }
  }

  // ==========================================
  // 5. CONTROL DEL MENÚ Hamburguesa
  // ==========================================
  
  function openMenu() {
    renderSavedSituations();
    renderDiaryEntries();
    sideMenu.classList.remove('hidden');
  }

  function closeMenu() {
    sideMenu.classList.add('hidden');
  }

  btnMenuToggle.addEventListener('click', openMenu);
  btnCloseMenu.addEventListener('click', closeMenu);
  menuOverlay.addEventListener('click', closeMenu);

  // Renderizar Situaciones Pendientes ("Lo dejo aquí por ahora")
  function renderSavedSituations() {
    const stored = localStorage.getItem('parejaos_saved_situations');
    const situations = stored ? JSON.parse(stored) : [];
    
    savedSituationsList.innerHTML = '';
    
    if (situations.length === 0) {
      savedSituationsList.innerHTML = '<li class="empty-state">No tienes situaciones guardadas</li>';
      return;
    }

    situations.forEach(item => {
      const li = document.createElement('li');
      li.className = 'saved-item';
      li.innerHTML = `
        <div class="saved-item-header">
          <span class="saved-item-date">${item.date}</span>
          <button class="btn-delete-saved" data-id="${item.id}" aria-label="Eliminar">&times;</button>
        </div>
        <div class="saved-item-body">
          <p><strong>Hecho:</strong> "${item.hecho}"</p>
          <p><strong>Emoción:</strong> "${item.emocion || 'Incómodo/a'}"</p>
          <p><strong>Historia:</strong> "${item.interpretacion}"</p>
        </div>
        <div class="saved-item-footer">
          <button class="btn-item-resume" data-id="${item.id}">Preparar conversación</button>
        </div>
      `;
      savedSituationsList.appendChild(li);
    });

    // Eventos
    savedSituationsList.querySelectorAll('.btn-delete-saved').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.getAttribute('data-id'));
        deleteSavedSituation(id);
      });
    });

    savedSituationsList.querySelectorAll('.btn-item-resume').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.getAttribute('data-id'));
        resumeSavedSituation(id);
      });
    });
  }

  function deleteSavedSituation(id) {
    const stored = localStorage.getItem('parejaos_saved_situations');
    let situations = stored ? JSON.parse(stored) : [];
    situations = situations.filter(s => s.id !== id);
    localStorage.setItem('parejaos_saved_situations', JSON.stringify(situations));
    renderSavedSituations();
  }

  function resumeSavedSituation(id) {
    const stored = localStorage.getItem('parejaos_saved_situations');
    const situations = stored ? JSON.parse(stored) : [];
    const item = situations.find(s => s.id === id);
    
    if (item) {
      state.currentWorkflow = {
        hecho: item.hecho,
        interpretacion: item.interpretacion,
        emocion: item.emocion || "incómodo/a",
        seguro: "",
        objetivo: item.objetivo || "Entender qué ha pasado"
      };
      
      closeMenu();
      w1s3MirrorText.textContent = `"${item.interpretacion}"`;
      resetChoicesW1S3();
      transitionTo('screen-w1-s3');
    }
  }

  // Renderizar bitácora completa ("Nuestro Diario")
  function renderDiaryEntries() {
    const stored = localStorage.getItem('parejaos_diary_entries');
    const entries = stored ? JSON.parse(stored) : [];
    
    diaryEntriesList.innerHTML = '';
    
    if (entries.length === 0) {
      diaryEntriesList.innerHTML = '<li class="empty-state">No hay registros guardados aún</li>';
      return;
    }

    entries.forEach(item => {
      const li = document.createElement('li');
      const isAgreement = item.resultado === 'agreement';
      li.className = `saved-item ${isAgreement ? 'diary-entry-agreement' : 'diary-entry-tense'}`;
      
      li.innerHTML = `
        <div class="saved-item-header">
          <span class="saved-item-date">${item.date}</span>
          <button class="btn-delete-diary" data-id="${item.id}" aria-label="Eliminar">&times;</button>
        </div>
        <div class="saved-item-body">
          <p><strong>Hecho:</strong> "${item.hecho}"</p>
          <p><strong>Emoción:</strong> "${item.emocion || 'Incómodo/a'}"</p>
          <p><strong>Pensamiento:</strong> "${item.interpretacion}"</p>
          
          ${isAgreement 
            ? `<span class="diary-tag tag-agreement">🤝 Acuerdo: "${item.acuerdo}"</span>`
            : `<span class="diary-tag tag-tense">🔴 Se tensó la conversación</span>`
          }
        </div>
      `;
      diaryEntriesList.appendChild(li);
    });

    // Eventos de borrado del diario
    diaryEntriesList.querySelectorAll('.btn-delete-diary').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.getAttribute('data-id'));
        deleteDiaryEntry(id);
      });
    });
  }

  function deleteDiaryEntry(id) {
    const stored = localStorage.getItem('parejaos_diary_entries');
    let entries = stored ? JSON.parse(stored) : [];
    entries = entries.filter(e => e.id !== id);
    localStorage.setItem('parejaos_diary_entries', JSON.stringify(entries));
    renderDiaryEntries();
  }


  // ==========================================
  // 6. FLUJO 1: "ME HA MOLESTADO ALGO"
  // ==========================================
  
  // Renderizador común de listas dinámicas
  function renderOptionsList(container, items, stateKey, nextButton, customWrapper, storageKey) {
    container.innerHTML = '';
    
    items.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'select-option-btn';
      btn.setAttribute('data-value', item);
      btn.innerHTML = `
        <span class="option-btn-text">${item}</span>
        <button class="btn-delete-option" aria-label="Eliminar">&times;</button>
      `;

      btn.addEventListener('click', () => {
        if (container.classList.contains('editing-mode')) return;
        container.querySelectorAll('.select-option-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        state.currentWorkflow[stateKey] = item;
        nextButton.disabled = false;
        customWrapper.classList.add('hidden');
      });

      btn.querySelector('.btn-delete-option').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteOption(items, item, storageKey, () => {
          renderOptionsList(container, items, stateKey, nextButton, customWrapper, storageKey);
        });
      });

      container.appendChild(btn);
    });

    const otherBtn = document.createElement('button');
    otherBtn.className = 'select-option-btn btn-other-option';
    otherBtn.innerText = 'Otra...';
    otherBtn.addEventListener('click', () => {
      if (container.classList.contains('editing-mode')) return;
      container.querySelectorAll('.select-option-btn').forEach(b => b.classList.remove('selected'));
      otherBtn.classList.add('selected');
      customWrapper.classList.remove('hidden');
      customWrapper.querySelector('input').focus();
      nextButton.disabled = true;
    });
    container.appendChild(otherBtn);
  }

  function handleAddCustomOption(inputEl, itemsArray, storageKey, container, stateKey, nextButton, customWrapper) {
    const val = inputEl.value.trim();
    if (val) {
      itemsArray.push(val);
      localStorage.setItem(storageKey, JSON.stringify(itemsArray));
      
      state.currentWorkflow[stateKey] = val;
      renderOptionsList(container, itemsArray, stateKey, nextButton, customWrapper, storageKey);
      
      container.querySelectorAll('.select-option-btn').forEach(b => {
        if (b.getAttribute('data-value') === val) {
          b.classList.add('selected');
        }
      });

      inputEl.value = '';
      customWrapper.classList.add('hidden');
      nextButton.disabled = false;
    }
  }

  function deleteOption(array, val, storageKey, callback) {
    const idx = array.indexOf(val);
    if (idx > -1) {
      array.splice(idx, 1);
      localStorage.setItem(storageKey, JSON.stringify(array));
      callback();
    }
  }

  function setupEditToggler(btnEdit, container, customWrapper) {
    btnEdit.addEventListener('click', () => {
      const isEditing = container.classList.toggle('editing-mode');
      btnEdit.innerText = isEditing ? 'Hecho' : 'Personalizar lista';
      customWrapper.classList.add('hidden');
    });
  }

  // --- PANTALLA 1: HECHOS ---
  
  btnAnnoyed.addEventListener('click', () => {
    state.currentWorkflow = { hecho: "", interpretacion: "", emocion: "", seguro: "", objetivo: "" };
    renderOptionsList(w1s1OptionsList, state.hechos, 'hecho', w1s1BtnNext, w1s1CustomWrapper, 'parejaos_hechos');
    w1s1BtnNext.disabled = true;
    w1s1CustomWrapper.classList.add('hidden');
    w1s1CustomInput.value = '';
    w1s1OptionsList.classList.remove('editing-mode');
    w1s1BtnEdit.innerText = 'Personalizar lista';
    transitionTo('screen-w1-s1');
  });

  w1s1BtnBack.addEventListener('click', () => transitionTo('screen-status'));
  setupEditToggler(w1s1BtnEdit, w1s1OptionsList, w1s1CustomWrapper);

  w1s1BtnAddCustom.addEventListener('click', () => {
    handleAddCustomOption(w1s1CustomInput, state.hechos, 'parejaos_hechos', w1s1OptionsList, 'hecho', w1s1BtnNext, w1s1CustomWrapper);
  });
  w1s1CustomInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddCustomOption(w1s1CustomInput, state.hechos, 'parejaos_hechos', w1s1OptionsList, 'hecho', w1s1BtnNext, w1s1CustomWrapper);
  });

  w1s1BtnNext.addEventListener('click', () => {
    renderOptionsList(w1s2OptionsList, state.interpretaciones, 'interpretacion', w1s2BtnNext, w1s2CustomWrapper, 'parejaos_interpretaciones');
    w1s2BtnNext.disabled = true;
    w1s2CustomWrapper.classList.add('hidden');
    w1s2CustomInput.value = '';
    w1s2OptionsList.classList.remove('editing-mode');
    w1s2BtnEdit.innerText = 'Personalizar lista';
    transitionTo('screen-w1-s2');
  });


  // --- PANTALLA 2: INTERPRETACIÓN ---
  
  w1s2BtnBack.addEventListener('click', () => transitionTo('screen-w1-s1'));
  setupEditToggler(w1s2BtnEdit, w1s2OptionsList, w1s2CustomWrapper);

  w1s2BtnAddCustom.addEventListener('click', () => {
    handleAddCustomOption(w1s2CustomInput, state.interpretaciones, 'parejaos_interpretaciones', w1s2OptionsList, 'interpretacion', w1s2BtnNext, w1s2CustomWrapper);
  });
  w1s2CustomInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddCustomOption(w1s2CustomInput, state.interpretaciones, 'parejaos_interpretaciones', w1s2OptionsList, 'interpretacion', w1s2BtnNext, w1s2CustomWrapper);
  });

  w1s2BtnNext.addEventListener('click', () => {
    renderOptionsList(w1s2_5OptionsList, state.emociones, 'emocion', w1s2_5BtnNext, w1s2_5CustomWrapper, 'parejaos_emociones');
    w1s2_5BtnNext.disabled = true;
    w1s2_5CustomWrapper.classList.add('hidden');
    w1s2_5CustomInput.value = '';
    w1s2_5OptionsList.classList.remove('editing-mode');
    w1s2_5BtnEdit.innerText = 'Personalizar lista';
    transitionTo('screen-w1-s2-5');
  });


  // --- PANTALLA 2.5: EMOCIONES ---
  
  w1s2_5BtnBack.addEventListener('click', () => transitionTo('screen-w1-s2'));
  setupEditToggler(w1s2_5BtnEdit, w1s2_5OptionsList, w1s2_5CustomWrapper);

  w1s2_5BtnAddCustom.addEventListener('click', () => {
    handleAddCustomOption(w1s2_5CustomInput, state.emociones, 'parejaos_emociones', w1s2_5OptionsList, 'emocion', w1s2_5BtnNext, w1s2_5CustomWrapper);
  });
  w1s2_5CustomInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleAddCustomOption(w1s2_5CustomInput, state.emociones, 'parejaos_emociones', w1s2_5OptionsList, 'emocion', w1s2_5BtnNext, w1s2_5CustomWrapper);
  });

  w1s2_5BtnNext.addEventListener('click', () => {
    w1s3MirrorText.textContent = `"${state.currentWorkflow.interpretacion}"`;
    resetChoicesW1S3();
    transitionTo('screen-w1-s3');
  });


  // --- PANTALLA 3: VALIDACIÓN COGNITIVA ---
  
  w1s3BtnBack.addEventListener('click', () => transitionTo('screen-w1-s2-5'));

  function resetChoicesW1S3() {
    w1s3Choices.forEach(btn => btn.classList.remove('selected'));
    w1s3ValidationBox.classList.add('hidden');
    w1s3BtnNext.disabled = true;
  }

  w1s3Choices.forEach(btn => {
    btn.addEventListener('click', () => {
      w1s3Choices.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      
      const val = btn.getAttribute('data-value');
      state.currentWorkflow.seguro = val;
      
      w1s3ValidationBox.classList.remove('hidden');
      if (val === 'si') {
        w1s3ValidationText.innerHTML = "Entiendo. Es doloroso sentir que es así. Sigamos adelante para ver cómo expresar esto de forma que podáis conectar.";
      } else if (val === 'no') {
        w1s3ValidationText.innerHTML = "Es normal que tu mente intente rellenar los huecos cuando te sientes herido/a. Recuerda que la conversación os servirá para entenderos mejor, no para atacar.";
      } else {
        w1s3ValidationText.innerHTML = "Es completamente natural no saberlo con seguridad. La conversación servirá precisamente para comprender qué ha ocurrido, no para adivinar.";
      }
      
      w1s3BtnNext.disabled = false;
    });
  });

  w1s3BtnNext.addEventListener('click', () => {
    w1s4OptionsList.querySelectorAll('.select-option-btn').forEach(b => b.classList.remove('selected'));
    w1s4CustomWrapper.classList.add('hidden');
    w1s4CustomInput.value = '';
    w1s4BtnNext.disabled = true;
    transitionTo('screen-w1-s4');
  });


  // --- PANTALLA 4: INTENCIÓN ---
  
  w1s4BtnBack.addEventListener('click', () => transitionTo('screen-w1-s3'));

  w1s4OptionsList.querySelectorAll('.select-option-btn:not(.btn-other-option)').forEach(btn => {
    btn.addEventListener('click', () => {
      w1s4OptionsList.querySelectorAll('.select-option-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.currentWorkflow.objetivo = btn.getAttribute('data-value');
      w1s4CustomWrapper.classList.add('hidden');
      w1s4BtnNext.disabled = false;
    });
  });

  w1s4OtherTrigger.addEventListener('click', () => {
    w1s4OptionsList.querySelectorAll('.select-option-btn').forEach(b => b.classList.remove('selected'));
    w1s4OtherTrigger.classList.add('selected');
    w1s4CustomWrapper.classList.remove('hidden');
    w1s4CustomInput.focus();
    w1s4BtnNext.disabled = true;
  });

  w1s4BtnAddCustom.addEventListener('click', () => {
    const val = w1s4CustomInput.value.trim();
    if (val) {
      state.currentWorkflow.objetivo = val;
      w1s4CustomWrapper.classList.add('hidden');
      w1s4BtnNext.disabled = false;
    }
  });
  w1s4CustomInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const val = w1s4CustomInput.value.trim();
      if (val) {
        state.currentWorkflow.objetivo = val;
        w1s4CustomWrapper.classList.add('hidden');
        w1s4BtnNext.disabled = false;
      }
    }
  });

  w1s4BtnNext.addEventListener('click', () => {
    transitionTo('screen-w1-s5');
  });


  // --- PANTALLA 5: DECISIÓN ---
  
  w1s5BtnBack.addEventListener('click', () => transitionTo('screen-w1-s4'));

  w1s5BtnYes.addEventListener('click', () => {
    const flow = state.currentWorkflow;
    
    const hechoLower = flow.hecho.charAt(0).toLowerCase() + flow.hecho.slice(1);
    const interpretacionLower = flow.interpretacion.charAt(0).toLowerCase() + flow.interpretacion.slice(1);
    const emocionLower = flow.emocion.charAt(0).toLowerCase() + flow.emocion.slice(1);
    const objetivoLower = flow.objetivo.charAt(0).toLowerCase() + flow.objetivo.slice(1);

    w1prepCardText.innerHTML = `
      "Cuando pasó que <strong>${hechoLower}</strong>, me sentí <strong>${emocionLower}</strong> porque mi mente empezó a pensar que <strong>${interpretacionLower}</strong>. Me gustaría que habláramos un momento para <strong>${objetivoLower}</strong>."
    `;
    
    w1prepCopyAlert.classList.add('hidden');
    transitionTo('screen-w1-prep');
  });

  w1s5BtnLater.addEventListener('click', () => {
    const flow = state.currentWorkflow;
    
    const situation = {
      id: Date.now(),
      date: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }),
      hecho: flow.hecho,
      interpretacion: flow.interpretacion,
      emocion: flow.emocion,
      objetivo: flow.objetivo
    };

    const stored = localStorage.getItem('parejaos_saved_situations');
    const situations = stored ? JSON.parse(stored) : [];
    situations.unshift(situation);
    localStorage.setItem('parejaos_saved_situations', JSON.stringify(situations));

    transitionTo('screen-status');
    setTimeout(() => {
      openMenu();
    }, 400);
  });

  w1s5BtnNo.addEventListener('click', () => {
    transitionTo('screen-status');
  });


  // --- PANTALLA PREPARACIÓN CONVERSACIÓN (Guía de Charla) ---

  w1prepBtnCopy.addEventListener('click', () => {
    const text = w1prepCardText.innerText;
    navigator.clipboard.writeText(text).then(() => {
      w1prepCopyAlert.classList.remove('hidden');
      setTimeout(() => {
        w1prepCopyAlert.classList.add('hidden');
      }, 2000);
    });
  });

  // "Ya hemos hablado" transiciona a la pantalla de resultado
  w1prepBtnTalked.addEventListener('click', () => {
    transitionTo('screen-w1-outcome');
  });


  // ==========================================
  // 8. FASE 3: LÓGICA DE REGISTRO DE RESULTADOS
  // ==========================================
  
  w1outcomeBtnBack.addEventListener('click', () => transitionTo('screen-w1-prep'));

  // Resultado: Se tensó la conversación ➔ Salta a la Pausa de 20 minutos
  btnOutcomeTense.addEventListener('click', () => {
    const flow = state.currentWorkflow;
    
    // Guardar registro de la situación tensada en el Diario
    const diaryEntry = {
      id: Date.now(),
      date: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }),
      hecho: flow.hecho,
      interpretacion: flow.interpretacion,
      emocion: flow.emocion,
      resultado: 'tense'
    };

    const stored = localStorage.getItem('parejaos_diary_entries');
    const entries = stored ? JSON.parse(stored) : [];
    entries.unshift(diaryEntry);
    localStorage.setItem('parejaos_diary_entries', JSON.stringify(entries));

    // Resetear el flujo de preparación
    state.currentWorkflow = { hecho: "", interpretacion: "", emocion: "", seguro: "", objetivo: "" };

    // Ir a la pantalla de pausa e iniciar el temporizador
    transitionTo('screen-pause');
    startPauseTimer();
  });

  // Resultado: Hemos llegado a un acuerdo ➔ Ir a escribir el acuerdo
  btnOutcomeAgreement.addEventListener('click', () => {
    const flow = state.currentWorkflow;
    
    // Configurar resumen visual en la pantalla de acuerdo
    w1agreementSummaryText.innerHTML = `
      <strong>Hecho:</strong> ${flow.hecho}<br>
      <strong>Emoción:</strong> ${flow.emocion}<br>
      <strong>Pensamiento:</strong> ${flow.interpretacion}
    `;

    w1agreementInput.value = '';
    btnSaveAgreement.disabled = true;
    transitionTo('screen-w1-agreement-form');
  });

  w1agreementBtnBack.addEventListener('click', () => transitionTo('screen-w1-outcome'));

  // Habilitar botón de guardar cuando se escribe algo en el textarea
  w1agreementInput.addEventListener('input', () => {
    btnSaveAgreement.disabled = w1agreementInput.value.trim().length === 0;
  });

  // Guardar el acuerdo en "Nuestro Diario" y volver
  btnSaveAgreement.addEventListener('click', () => {
    const flow = state.currentWorkflow;
    const agreementVal = w1agreementInput.value.trim();
    
    const diaryEntry = {
      id: Date.now(),
      date: new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }),
      hecho: flow.hecho,
      interpretacion: flow.interpretacion,
      emocion: flow.emocion,
      resultado: 'agreement',
      acuerdo: agreementVal
    };

    // Guardar en el diario
    const stored = localStorage.getItem('parejaos_diary_entries');
    const entries = stored ? JSON.parse(stored) : [];
    entries.unshift(diaryEntry);
    localStorage.setItem('parejaos_diary_entries', JSON.stringify(entries));

    // Resetear el flujo
    state.currentWorkflow = { hecho: "", interpretacion: "", emocion: "", seguro: "", objetivo: "" };

    // Volver a inicio y desplegar el menú para mostrar el diario
    transitionTo('screen-status');
    setTimeout(() => {
      openMenu();
    }, 400);
  });


  // ==========================================
  // 9. LÓGICA DEL TEMPORIZADOR DE PAUSA (FASE 1)
  // ==========================================
  
  [btnTense, btnArguing].forEach(btn => {
    btn.addEventListener('click', (e) => {
      const text = e.currentTarget.querySelector('.card-text').innerText;
      
      // Integración con el botón general "La conversación empieza a tensarse"
      if (e.currentTarget.id === 'btn-tense' || e.currentTarget.id === 'btn-arguing') {
        // Redirigir directamente a la pausa de 20 minutos
        transitionTo('screen-pause');
        startPauseTimer();
      }
    });
  });

  btnPauseTrigger.addEventListener('click', () => {
    transitionTo('screen-pause');
    startPauseTimer();
  });

  btnCancelPause.addEventListener('click', () => {
    stopPauseTimer();
    transitionTo('screen-status');
    resetTimerUI();
  });

  function startPauseTimer() {
    state.pauseTimeRemaining = state.TOTAL_PAUSE_TIME;
    updateTimerDisplay();
    updateProgressRing();

    messageQuote.innerHTML = '"La pausa no es evitar el problema. Es darnos tiempo para regularnos y poder volver a hablar mejor."';
    btnCancelPause.innerText = 'Cancelar pausa';

    state.pauseInterval = setInterval(() => {
      if (state.pauseTimeRemaining > 0) {
        state.pauseTimeRemaining--;
        updateTimerDisplay();
        updateProgressRing();
      } else {
        handleTimerCompletion();
      }
    }, 1000);
  }

  function stopPauseTimer() {
    if (state.pauseInterval) {
      clearInterval(state.pauseInterval);
      state.pauseInterval = null;
    }
  }

  function updateTimerDisplay() {
    const mins = Math.floor(state.pauseTimeRemaining / 60);
    const secs = state.pauseTimeRemaining % 60;
    timeDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function updateProgressRing() {
    const ratio = state.pauseTimeRemaining / state.TOTAL_PAUSE_TIME;
    const offset = state.RING_CIRCUMFERENCE - (ratio * state.RING_CIRCUMFERENCE);
    progressRing.style.strokeDashoffset = offset;
  }

  function resetTimerUI() {
    state.pauseTimeRemaining = state.TOTAL_PAUSE_TIME;
    progressRing.style.strokeDashoffset = 0;
    timeDisplay.textContent = "20:00";
  }

  function handleTimerCompletion() {
    stopPauseTimer();
    timeDisplay.textContent = "Listo";
    progressRing.style.strokeDashoffset = state.RING_CIRCUMFERENCE;
    messageQuote.innerHTML = '<strong>El tiempo ha terminado.</strong><br>Si os sentís listos, es un buen momento para volver a hablar con calma y cariño.';
    btnCancelPause.innerText = 'Volver al inicio';
  }

});
