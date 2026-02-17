# Running the Bidding System

## Setting up the Prisma db

1. edit .env file
`
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/luxor?schema=public"
`

2. Create db
`
createdb -U USERNAME luxor
`

3. Run Prisma migrations
`
npx prisma migrate dev --name init
`

4. Install Faker
`
npm install @faker-js/faker
`

5. populate db with seed data
`
npx prisma db seed
`

6. Access the db visually
`
npx prisma studio
`

## Running the web-app
`
npm run dev
`


# Questions to think about after completion

1. How would you monitor the application to ensure it is running smoothly?
- I would track different performance metrics like response times, CPU and memory usage, and uptime/downtime.
- I would also track the backend (API and database calls) to make sure responses are not too slow, check if there are any issues with database operations, and check if there are any failed API calls.
- Something I would also do is simulate load testing where many users would be placing bids or editing their collections all at once to see if the system is able to handle that amount of traffic.

2. How would you address scalability and performance?
- I would address optimization, specifically with the database. I could add indexing to speed up querying and sorting performance.
- I would also address what is loaded on the page. Instead of loading all of the collections at once, I could implement lazy loading so that the collections that would appear off-screen would not load until a user scrolls to them.

3. Trade-offs you had to choose when doing this challenge (the things you would do different with more time and resources)
- I focused more on functionality than UX. Since I am applying for a software engineer role, I felt that spending more of my time on the technical coding portion would better showcase my skills than working out the visual design of the app. If I had more time, I would have invested more time into developing the UX, such as researching other bidding systems and conducting user research to see what real users would find more intuitive in an app like this. I would also create a modal for the createing and editing collections so that it is not just a prompt from the browser page.
- I also did not have enough time to complete all of the required functionality for the app. Since the user authentication portion was said to be optional, I decided to focus my time on assuming the current user was the owner of all of the collections so the options to click on were to edit/delete a collection and accept/reject a bid. If I had more time, I would have created a user authentication system and updated the schema to keep track of who owns what collection to adjust the UI so that owners of collections have edit access to them while for the ones they don't own, they are able to place bids (POST bid API endpoint) and edit/cancel their bids (PUT and DELETE bid API endpoints).