This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, need to take clone of project from this repo

```bash
git clone <git_Repository_url>
```

Now, need to insatll node_module folder

```bash
npm install
# or
yarn install
```

then, you can start your development server

```bash
npm run dev
# or
yarn run dev
```

Open [http://localhost:4000](http://localhost:4000) with your browser to see the result.
This "4000" Port id been configured in package.json file, if wish to change.
If changes than Open[http://localhost:{PORT}] #PORT which you have given in package.json file

Now, to build your code

```bash
npm build
# or
yarn build
```

Start server after build

```bash
npm start
# or
yarn start
```

Open [http://localhost:4000](http://localhost:4000) with your browser to see the result.

## Project configs

Api URl configs will be found in
`src/configs/config.js`

Rest configs can find on
`next.config.js`

You can start editing the page by modifying `pages/index.js`. The page auto-updates as you edit the file.

## Project directory

/public \
&nbsp;&nbsp;/locales \
&nbsp;&nbsp;&nbsp;&nbsp;de.jons \
&nbsp;&nbsp;&nbsp;&nbsp;en.json \
/src \
&nbsp;&nbsp;/pages #all routes \
&nbsp;&nbsp;&nbsp;&nbsp;\_app.js \
&nbsp;&nbsp;&nbsp;&nbsp;index.js \
&nbsp;&nbsp;&nbsp;&nbsp;/dashboard \
&nbsp;&nbsp;/services \
&nbsp;&nbsp;&nbsp;&nbsp;/api \
&nbsp;&nbsp;/views \
&nbsp;&nbsp;&nbsp;&nbsp;/components \
