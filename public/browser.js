// console.log("i am a developer")

document.addEventListener("click", (e) => {
  // update
  if (e.target.classList.contains("edit-me")) {
    let res = prompt(
      "Enter the new value",
      e.target.parentElement.parentElement.querySelector(".item-text").innerHTML
    );

    axios
      .post("/update-item", { text: res, id: e.target.getAttribute("data-id") })
      .then(() => {
        e.target.parentElement.parentElement.querySelector(
          ".item-text"
        ).innerHTML = res;
      })
      .catch(() => {
        console.log("error, try again...");
      });
  }

  // delete
  if (e.target.classList.contains("delete-me")) {
    if (confirm("do you delete this item?")) {
      axios
        .post("/delete-item", { id: e.target.getAttribute("data-id") })
        .then(() => {
          e.target.parentElement.parentElement.remove();
        })
        .catch(() => {
          console.log("error, try again...");
        });
    }
  }
});
