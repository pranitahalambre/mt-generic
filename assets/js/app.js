const cl = console.log;

const spinner = document.getElementById('spinner');
const postForm = document.getElementById('postForm');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const postContainer = document.getElementById('postContainer');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const POST_URL = `${BASE_URL}/posts`;

let postArr = [];

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000,
        showConfirmButton: false
    });
}

function makeApiCall({method,url,data = null,successCallback,errorCallback}) {

    spinner.classList.remove('d-none');

    const xhr = new XMLHttpRequest();

    xhr.open(method, url);

    xhr.setRequestHeader('Content-Type','application/json; charset=UTF-8');

    xhr.send(data ? JSON.stringify(data) : null);

    xhr.onload = function () {

        spinner.classList.add('d-none');

        if (xhr.status >= 200 && xhr.status < 299) {

            const res = xhr.responseText
                ? JSON.parse(xhr.responseText)
                : null;

            if (successCallback) {
                successCallback(res);
            }

        } else {

            if (errorCallback) {
                errorCallback(xhr);
            } else {
                snackbar('Something went wrong', 'error');
            }
        }
    };

    xhr.onerror = function () {

        spinner.classList.add('d-none');

        if (errorCallback) {
            errorCallback(xhr);
        } else {
            snackbar('Network Error', 'error');
        }
    };
}

function createPostCards(arr) {

    let result = '';

    arr.forEach(post => {
        result += `
            <div class="col-md-3 mb-3" id="${post.id}">
                <div class="card h-100 shadow-sm">

                    <div class="card-header">
                        <h5 class="mb-0">${post.title}</h5>
                    </div>

                    <div class="card-body">
                        <p>${post.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">

                        <button
                            onclick="onEdit(this)"
                            class="btn btn-sm btn-outline-primary">
                            Edit
                        </button>

                        <button
                            onclick="onRemove(this)"
                            class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>

                    </div>

                </div>
            </div>
        `;
    });

    postContainer.innerHTML = result;
}

function createSingleCard(post) {

    const col = document.createElement('div');

    col.className = 'col-md-3 mb-3';
    col.id = post.id;

    col.innerHTML = `
        <div class="card h-100 shadow-sm">

            <div class="card-header">
                <h5 class="mb-0">${post.title}</h5>
            </div>

            <div class="card-body">
                <p>${post.body}</p>
            </div>

            <div class="card-footer d-flex justify-content-between">

                <button
                    onclick="onEdit(this)"
                    class="btn btn-sm btn-outline-primary">
                    Edit
                </button>

                <button
                    onclick="onRemove(this)"
                    class="btn btn-sm btn-outline-danger">
                    Remove
                </button>

            </div>

        </div>
    `;

    postContainer.prepend(col);
}

function fetchPosts() {

    makeApiCall({
        method: 'GET',
        url: POST_URL,

        successCallback: function (data) {

            postArr = data;

            createPostCards([...data].reverse());
        },

        errorCallback: function () {
            snackbar('Failed to fetch posts', 'error');
        }
    });
}

function onPostSubmit(e) {

    e.preventDefault();

    const postObj = {
        title: titleControl.value.trim(),
        body: bodyControl.value.trim(),
        userId: userIdControl.value.trim()
    };

    makeApiCall({
        method: 'POST',
        url: POST_URL,
        data: postObj,

        successCallback: function (res) {

            createSingleCard({
                ...postObj,
                id: res.id
            });

            postForm.reset();

            snackbar('Post Added Successfully', 'success');
        },

        errorCallback: function () {
            snackbar('Failed to add post', 'error');
        }
    });
}

function onEdit(ele) {

    const editId = ele.closest('.col-md-3').id;

    localStorage.setItem('EDIT_ID', editId);

    makeApiCall({
        method: 'GET',
        url: `${POST_URL}/${editId}`,

        successCallback: function (editObj) {

            titleControl.value = editObj.title;
            bodyControl.value = editObj.body;
            userIdControl.value = editObj.userId;

            addPostBtn.classList.add('d-none');
            updatePostBtn.classList.remove('d-none');
        },

        errorCallback: function () {
            snackbar('Failed to fetch post', 'error');
        }
    });
}

function onPostUpdate() {

    const UPDATE_ID = localStorage.getItem('EDIT_ID');

    const UpdatedObj = {
        title: titleControl.value.trim(),
        body: bodyControl.value.trim(),
        userId: userIdControl.value.trim(),
        id: UPDATE_ID
    };

    makeApiCall({
        method: 'PATCH',
        url: `${POST_URL}/${UPDATE_ID}`,
        data: UpdatedObj,

        successCallback: function () {

            const card = document.getElementById(UPDATE_ID);

            card.querySelector('.card-header h5').innerText =
                UpdatedObj.title;

            card.querySelector('.card-body p').innerText =
                UpdatedObj.body;

            postForm.reset();

            addPostBtn.classList.remove('d-none');
            updatePostBtn.classList.add('d-none');

            localStorage.removeItem('EDIT_ID');

            snackbar('Post Updated Successfully', 'success');
        },

        errorCallback: function () {
            snackbar('Failed to update post', 'error');
        }
    });
}

function onRemove(ele) {

    const REMOVE_ID = ele.closest('.col-md-3').id;

    Swal.fire({
        title: `Are you sure?You want to delete this post with id ${REMOVE_ID}!`,
        text: 'You want be able to revert it!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        cancelButtonColor: '#0d6efd',
        confirmButtonText: 'Yes, Delete it!'
    }).then(result => {

        if (result.isConfirmed) {

            makeApiCall({
                method: 'DELETE',
                url: `${POST_URL}/${REMOVE_ID}`,

                successCallback: function () {

                    ele.closest('.col-md-3').remove();

                    snackbar('Post Deleted Successfully', 'success');
                },

                errorCallback: function () {
                    snackbar('Failed to delete post', 'error');
                }
            });
        }
    });
}


postForm.addEventListener('submit', onPostSubmit);
updatePostBtn.addEventListener('click', onPostUpdate);
fetchPosts();