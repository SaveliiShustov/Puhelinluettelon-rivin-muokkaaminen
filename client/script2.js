let users = [];

(loadPage = () => {
  fetch("http://localhost:3000/items")
    .then((res) => res.json())
    .then((data) => {
      users = data;
      displayUser(data);
    });
})();

const userDisplay = document.querySelector(".table");
displayUser = (data) => {
  userDisplay.innerHTML = `
    <thead>
    <tr>
      <th>Id</th>
      <th>Nimi</th>
      <th>Puhelin</th>
      <th>Muokkaa</th>
      <th>Poista</th>
    </tr>
    </thead>
     
    `;
  displayRow(data);
};

displayRow = (data) => {
  data.forEach((user) => {
    userDisplay.innerHTML += `
      <tbody>
      <tr>
  
          <td>${user.id}</td>
          <td>${user.nimi}</td>
          <td>${user.puhelin}</td>
          <td><input type="button" onClick="changeData(${user.id})" value="Muokkaa"/></td>
          <td><input type="button" onClick="removeRow(${user.id})" value="x"/></td>
      </tr>
      </tbody>
   
  `;
  });
};

removeRow = async (id) => {
  console.log(id);
  // Simple DELETE request with fetch
  let polku = "http://localhost:3000/items/" + id;
  await fetch(polku, { method: "DELETE" }).then(() =>
    console.log("Poisto onnistui")
  );
  window.location.reload(); //ladataan ikkuna uudelleen
};

changeData = (id) => {
  const vanha = document.querySelector(".muokkaa_rivi");
    if(vanha){
      vanha.remove();
    }
  const user = users.find(u => u.id === id);
  userDisplay.innerHTML += `
  <tbody class="muokkaa_rivi">
    <tr></tr>
    <tr>
      <td>Uudet tiedot</td>
      <td>
        <label for="nimi_muutettu">Nimi</label>
        <input name="nimi_muutettu" type="text" value="${user.nimi}"/>
      </td>
      <td>
        <label for="puhelin_muutettu">Puhelin</label>
        <input name="puhelin_muutettu" type="text" value="${user.puhelin}"/>
      </td>
      <td>
        <input type="button" onClick="updateData(${user.id})" value="Tallenna"/>
      </td>
      <td>
        <input type="button" onClick="updatePage()" value="x"/>
      </td>
    </tr>
  </tbody>
  `;
};

updateData = async(id) => {
  const nimi = document.querySelector("input[name='nimi_muutettu']").value;
  const puhelin = document.querySelector("input[name='puhelin_muutettu']").value;

  const updatedUser = {
    id: id,
    nimi: nimi,
    puhelin: puhelin
  };

  let polku = "http://localhost:3000/items/" + id;
  await fetch(polku,
  {method: "PUT",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(updatedUser)}, )
    .then(() => console.log("Muokkaus onnistui"));
  updatePage();
};

updatePage = () => {
    window.location.reload();
}

/**
 * Helper function for POSTing data as JSON with fetch.
 *
 * @param {Object} options
 * @param {string} options.url - URL to POST data to
 * @param {FormData} options.formData - `FormData` instance
 * @return {Object} - Response body from URL that was POSTed to
 */
async function postFormDataAsJson({ url, formData }) {
  const plainFormData = Object.fromEntries(formData.entries());
  const formDataJsonString = JSON.stringify(plainFormData);

  const fetchOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: formDataJsonString,
  };

  const response = await fetch(url, fetchOptions);

  if (!response.ok) {
    const errorMessage = await response.text();
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * Event handler for a form submit event.
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/submit_event
 *
 * @param {SubmitEvent} event
 */
async function handleFormSubmit(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const url = form.action;

  try {
    const formData = new FormData(form);

    const responseData = await postFormDataAsJson({ url, formData });
    await loadPage(); //päivitetään taulukkoon

    console.log({ responseData });
  } catch (error) {
    console.error(error);
  }
}

const exampleForm = document.getElementById("puhelintieto_lomake");
exampleForm.addEventListener("submit", handleFormSubmit);
